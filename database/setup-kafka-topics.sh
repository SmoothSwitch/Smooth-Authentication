#!/bin/bash

KAFKA_CONTAINER="smoothswitch-kafka"

echo "Creating Kafka topics..."

# Function to create a topic
create_topic() {
    local name=$1
    local partitions=$2
    local retention_ms=$3  # retention in milliseconds

    docker exec $KAFKA_CONTAINER \
        kafka-topics --create \
        --bootstrap-server localhost:9092 \
        --topic $name \
        --partitions $partitions \
        --replication-factor 1 \
        --config retention.ms=$retention_ms \
        --if-not-exists

    echo "  Created: $name ($partitions partitions)"
}

# 7 days in milliseconds = 604800000
# 1 day in milliseconds  = 86400000
# 3 days in milliseconds = 259200000
# 30 days in milliseconds = 2592000000

create_topic "network.switch.events"    12  604800000
create_topic "wallet.deductions"        12  604800000
create_topic "mno.deduction.results"    12  604800000
create_topic "payment.events"           6   604800000
create_topic "notifications.outbound"   6   86400000
create_topic "audit.events"             24  2592000000
create_topic "sim.events"               6   604800000
create_topic "nie.background.status"    6   259200000

echo ""
echo "All topics created. Verifying..."
docker exec $KAFKA_CONTAINER kafka-topics --list --bootstrap-server localhost:9092

