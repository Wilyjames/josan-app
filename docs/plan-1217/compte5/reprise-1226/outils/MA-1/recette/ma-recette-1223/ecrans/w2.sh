cd /tmp/claude-0/s/053264261257/scratchpad
sed "s/__X__/alt/" ml.js > ml-alt.js; curl --noproxy '*' -s -m 900 127.0.0.1:4951 --data-binary @ml-alt.js
sed "s/__X__/prod9/" ml.js > ml-p.js; curl --noproxy '*' -s -m 900 127.0.0.1:4961 --data-binary @ml-p.js
