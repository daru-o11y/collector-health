import os
import boto3
from boto3.dynamodb.conditions import Attr
from lib.utils import json_response

TABLE_NAME = os.environ["DYNAMODB_TABLE"]
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)


def handler(event, context):
    try:
        params = event.get("queryStringParameters") or {}
        filter_expr = None

        for key in ("account", "region", "status"):
            val = params.get(key)
            if val:
                condition = Attr(key).eq(val)
                filter_expr = condition if filter_expr is None else filter_expr & condition

        scan_kwargs = {}
        if filter_expr:
            scan_kwargs["FilterExpression"] = filter_expr

        items = []
        while True:
            resp = table.scan(**scan_kwargs)
            items.extend(resp.get("Items", []))
            if "LastEvaluatedKey" not in resp:
                break
            scan_kwargs["ExclusiveStartKey"] = resp["LastEvaluatedKey"]

        return json_response(200, {"collectors": items})
    except Exception as e:
        return json_response(500, {"error": str(e)})
