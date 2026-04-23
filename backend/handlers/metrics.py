import os
import requests
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest
from botocore.session import Session
from lib.utils import json_response, get_amp_query_url

WORKSPACE_ID = os.environ["AMP_WORKSPACE_ID"]
REGION = os.environ.get("AWS_REGION", "us-east-1")


def _signed_request(url, params):
    req = AWSRequest(method="GET", url=url, params=params)
    SigV4Auth(Session().get_credentials(), "aps", REGION).add_auth(req)
    return requests.get(url, params=params, headers=dict(req.headers), timeout=10)


def handler(event, context):
    try:
        params = event.get("queryStringParameters") or {}
        query = params.get("query")
        if not query:
            return json_response(400, {"error": "Missing 'query' parameter"})

        url = get_amp_query_url(WORKSPACE_ID, REGION)
        resp = _signed_request(url, {"query": query})
        resp.raise_for_status()

        return json_response(200, resp.json())
    except requests.RequestException as e:
        return json_response(502, {"error": str(e)})
    except Exception as e:
        return json_response(500, {"error": str(e)})
