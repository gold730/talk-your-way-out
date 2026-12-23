# Copies only the page and what it needs, the same files .assetsignore lets through
set -e
rm -rf out && mkdir out
cp -r ../../index.html ../../art ../../game out
rm out/art/preview.html
