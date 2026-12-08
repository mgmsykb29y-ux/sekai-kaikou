#!/bin/sh
# 8〜15章の仲間と追加の★1（元絵は stock/）の切り抜き指定。使い方: sh tools/sheets2.sh
A=stock/ch8_15
B=stock/star1
cut() { python3 -I tools/slice.py "$@" --auto; }
three() { echo "$1_0 $1_1 $1_2"; }
four() { echo "$1_0 $1_1 $1_2 $1_2b"; }
cut $A/01.webp 2 2 $(four tetsu)
cut $A/02.webp 3 2 $(three homura) $(three pico)
cut $A/03.webp 3 2 $(three hanika) - - -
cut $A/r3_yuno_chuta.webp 3 2 $(three yuno) $(three chuta)
cut $A/04.webp 2 2 $(four nagi) --gap=1162,49 --gap=1101,67 --gap=1080,34 --gap=492,75 --gap=992,66 --gap=432,152 --gap=833,159 --gap=831,227 --gap=1014,242 --gap=811,286 --gap=787,295 --gap=257,735 --gap=287,813 --gap=230,716 --gap=159,833 --gap=136,903 --gap=106,1042 --gap=952,896 --gap=876,946 --gap=1085,705 --gap=1065,727 --gap=811,709
cut $A/05.webp 3 2 $(three karin) $(three valve)
cut $A/06.webp 3 2 $(three gabu) $(three shion)
cut $A/r5_piera.webp 2 2 $(four piera)
cut $A/r2_sora_komugi.webp 3 2 $(three sora) $(three komugi)
cut $A/09.webp 3 2 $(three kanizo) $(three namakichi)
cut $A/10.webp 2 2 $(four hyoga)
cut $A/11.webp 3 2 $(three tatara) - - -
cut $A/12.webp 3 2 $(three manmo) $(three goma)
cut $A/13.webp 2 2 $(four lyle)
cut $A/r4_shirue_nefe.webp 3 2 $(three silue) $(three nefe)
cut $A/14.webp 3 2 - - - $(three rock) --erase=318,631,375,705
cut $A/15.webp 3 2 $(three oasi) $(three koro) --keep=1044,699
cut $A/16.webp 2 2 riko_0 riko_1 riko_2 - --erase=432,22,511,127
cut $A/r7_riko_b.webp 1 1 riko_2b
cut $A/17.webp 3 2 $(three daiya) - - - --erase=246,127,323,219
cut $A/18.webp 3 2 $(three hatomaru) $(three kogane) --erase=248,139,322,229 --keep=1236,176 --seal=3
cut $A/19.webp 2 2 $(four kanade) --erase=421,28,502,118
cut $A/20.webp 3 2 $(three type) $(three seto) --erase=240,143,316,236
cut $A/21.webp 3 2 $(three ruby) $(three saisuke) --erase=235,145,310,232 --erase=237,630,312,717
cut $A/22.webp 2 2 $(four hajime) --erase=420,54,506,155
cut $A/r1_hanabi_mizuki.webp 3 2 $(three hanabi) $(three mizuki)
cut $A/24.webp 3 2 haneto_0 haneto_1 - $(three mikoto) --erase=231,118,309,205 --erase=221,574,293,657
cut $A/r6_riko_haneto.webp 2 1 - haneto_2
cut $B/a01.webp 3 2 - - - $(three chun)
# ジハンは白い枠が抜けないよう --auto なし
python3 -I tools/slice.py $B/r8_jihan.webp 3 1 $(three jihan)
i=2
for pair in "kinosuke ganta" "pump nyoro" "ringon swan" "cube stella" "keshibo orizuru" "buta tipo" "jiri kururu" "miu puku" "baku tsumiki" "vanilla okoji" "meer dogu" "hanko arai" "enpi chikyu" "kamono wata"; do
  set -- $pair
  n=$(printf %02d $i); k=''
  case $n in
    05) k='--keep=572,216 --keep=1208,184' ;;
    08) k='--keep=1222,661' ;;
    09) k='--keep=589,796 --keep=1071,654' ;;
  esac
  cut $B/a$n.webp 3 2 $(three $1) $(three $2) $k
  i=$((i+1))
done
