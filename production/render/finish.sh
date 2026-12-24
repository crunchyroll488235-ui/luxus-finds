cd /path/to/workspace/cg; O=/path/to/luxus-finds/public/film
po(){ ffmpeg -v error -y -ss $3 -i mas/$1.mkv -frames:v 1 -q:v 2 mas/$2.png && convert mas/$2.png $4 -quality 80 $O/$2.webp; }
for x in "roller tall" "box tall" "roller wide"; do bash mk.sh $x; done
until grep -q FINISHED final3.log; do sleep 5; done; bash mk.sh box wide
po roller-wide-clean ad-roller-wide 0.75; po box-wide-clean ad-box-wide 1.2; po roller-tall-clean ad-roller-tall .75 "-resize 900x"; po box-tall-clean ad-box-tall 1.2 "-resize 900x"
po roller-wide-captions film-roller-wide 6.9; po box-wide-captions film-box-wide 2.9; po roller-tall-captions film-roller-tall 6.9 "-resize 900x"; po box-tall-captions film-box-tall 2.9 "-resize 900x"
ls -la $O | grep -E "(ad|film)-" | awk '{print $5,$9}'; echo ENCODED
