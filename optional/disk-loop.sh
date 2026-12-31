#!/bin/sh
# Writes how full the media drive is, once a minute, then runs the web server
while :; do df -Pk /media | awk 'NR==2{printf "{\"used\":%.0f,\"free\":%.0f}",$3*1024,$4*1024}' > /tmp/disk.new && mv /tmp/disk.new /tmp/disk.json; sleep 60; done &
exec nginx -g 'daemon off;'
