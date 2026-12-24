# mk.sh film kind : join, encode and poster the clean (billboard) and captioned (product page) versions
cd /path/to/workspace/cg; f=$1; k=$2; O=/path/to/luxus-finds/public/film; mkdir -p mas
for m in clean captions; do
  for i in 0 1; do ../v/bin/python -I edit.py $f $k $m $PWD/mas/$f-$k-$m.mkv $i 2 & done; wait
  printf "file '%s'\nfile '%s'\n" $f-$k-${m}_0.mkv $f-$k-${m}_1.mkv > mas/$f-$k-$m.txt; ffmpeg -v error -y -f concat -safe 0 -i mas/$f-$k-$m.txt -c copy mas/$f-$k-$m.mkv
done
V="-c:v libx264 -profile:v high -preset slow -crf 20 -pix_fmt yuv420p -g 48 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf hqdn3d=0:0:2.5:2.5 -movflags +faststart"
S=""; [ $k = tall ] && S=",scale=900:1600:flags=lanczos"
ffmpeg -v error -y -i mas/$f-$k-clean.mkv -an ${V/2.5:2.5/2.5:2.5$S} $O/ad-$f-$k.mp4 &
ffmpeg -v error -y -i mas/$f-$k-captions.mkv -i snd/${f}_n.wav -map 0:v -map 1:a -c:a aac -b:a 160k -shortest ${V/2.5:2.5/2.5:2.5$S} $O/film-$f-$k.mp4 & wait
A="-c:v libsvtav1 -preset 6 -crf 32 -pix_fmt yuv420p -g 96"
ffmpeg -v error -y -i $O/ad-$f-$k.mp4 -an $A $O/ad-$f-$k.webm 2>/dev/null; ffmpeg -v error -y -i $O/film-$f-$k.mp4 $A -c:a libopus -b:a 112k $O/film-$f-$k.webm 2>/dev/null
echo "made $f $k"
