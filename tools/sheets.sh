#!/bin/sh
# 受け取ったシートごとの切り抜き指定の記録。使い方: sh tools/sheets.sh <元画像のフォルダ>
U=$1
python3 -I tools/slice.py $U/9cfc61cb-image.png 2 2 leo_0 leo_1 leo_2 leo_2b --hole=302,690,86
python3 -I tools/slice.py $U/46c88daf-image.png 2 2 mio_0 mio_1 mio_2 mio_2b --gap=1030,126 --gap=764,157 --gap=816,244 --gap=201,245 --gap=403,717 --gap=208,742 --gap=1049,737 --gap=1080,693 --gap=785,748 --gap=744,780 --gap=501,850 --gap=478,872 --gap=98,911 --gap=91,938 --gap=1191,915 --gap=542,975 --gap=569,958
python3 -I tools/slice.py $U/eee7a68f-image.png 2 2 moko_0 moko_1 moko_2 moko_2b --gap=86,780 --gap=796,881 --gap=1164,1003
python3 -I tools/slice.py $U/599622e7-image.png 2 2 zero_0 zero_1 zero_2 zero_2b --gap=451,375 --gap=287,697 --gap=873,652 --gap=1048,962 --gap=741,1006
