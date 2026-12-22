"""Restrict every GA4 report to the production site.

GA4 property 530090453 also received hits from Vercel preview deployments and localhost
until v2.468 (2026-12-21): 90 of 150 key events in the 28 days to 19 Dec came from
preview hosts, and preview page views inflated sessions. The site no longer sends them,
but history keeps them, so every report filters on hostName.

Usage: client = production_only(BetaAnalyticsDataClient(credentials=creds))
Every run_report call through the wrapped client gets hostName in PRODUCTION_HOSTS,
AND-ed with any dimension_filter the caller already set.
"""
PRODUCTION_HOSTS = ['kabatone.com', 'www.kabatone.com']


def host_filter():
    from google.analytics.data_v1beta.types import Filter, FilterExpression
    return FilterExpression(filter=Filter(
        field_name='hostName',
        in_list_filter=Filter.InListFilter(values=PRODUCTION_HOSTS)))


def with_host_filter(request):
    from google.analytics.data_v1beta.types import FilterExpression, FilterExpressionList
    existing = request.dimension_filter
    if existing and (existing.filter.field_name or existing.and_group.expressions
                     or existing.or_group.expressions or existing.not_expression.filter.field_name):
        request.dimension_filter = FilterExpression(
            and_group=FilterExpressionList(expressions=[existing, host_filter()]))
    else:
        request.dimension_filter = host_filter()
    return request


class production_only:
    def __init__(self, client):
        self._client = client

    def run_report(self, request=None, **kw):
        return self._client.run_report(with_host_filter(request), **kw)

    def __getattr__(self, name):
        return getattr(self._client, name)
