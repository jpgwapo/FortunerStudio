#!/bin/sh
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood test
blood build --target wasm32-unknown-unknown --emit cdylib -o fortuner.wasm
