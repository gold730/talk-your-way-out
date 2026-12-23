# Copies only the page and what it needs, the same files .assetsignore lets through
set -e
rm -rf out && mkdir out
cp -r ../../index.html ../../art ../../game ../../robots.txt ../../sitemap.xml ../../fbd77a0a2f7661d25dadc5b1e4203be5.txt out
rm out/art/preview.html
