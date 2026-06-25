#!/bin/bash

REGISTRY="http://localhost:8081"

register_schema() {
    local topic=$1
    local file=$2

    # Read the schema file and escape it for JSON
    local schema=$(cat $file | python3 -c "import sys,json; print(json.dumps(sys.stdin.read()))")

    curl -s -X POST \
        -H "Content-Type: application/vnd.schemaregistry.v1+json" \
        --data "{\"schema\": $schema}" \
        "$REGISTRY/subjects/${topic}-value/versions"

    echo ""
    echo "Registered schema for: $topic"
}

register_schema "wallet.deductions"       "schemas/wallet.deductions.avsc"
register_schema "mno.deduction.results"   "schemas/mno.deduction.results.avsc"
register_schema "payment.events"          "schemas/payment.events.avsc"
register_schema "notifications.outbound"  "schemas/notifications.outbound.avsc"
register_schema "audit.events"            "schemas/audit.events.avsc"

echo ""
echo "All schemas registered."
echo "Verify at: http://localhost:8081/subjects"
