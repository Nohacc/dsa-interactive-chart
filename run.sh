#!/usr/bin/env bash
set -e

mkdir -p build
find src/main/java -name "*.java" > build/sources.txt
javac -d build @build/sources.txt
echo "Compiled successfully. Starting server at http://localhost:8080 ..."
java -cp build com.dsa.chart.Main
