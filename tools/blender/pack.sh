#!/bin/sh
# Shrinks Blender's .glb files for the web: 14-bit positions, 8-bit normals, 16-bit colours, then gzip.
#   sh tools/blender/pack.sh BUILD_DIR            -> models/*.glb.gz
#   sh tools/blender/pack.sh BUILD_DIR TEXT_DIR   -> also base64 .js copies, for hosts that serve text files only
set -e; here=$(cd "$(dirname "$0")/../.." && pwd)
for f in people movers nature village; do
  npx -y @gltf-transform/cli@4.5.1 quantize "$1/$f.glb" "$1/q_$f.glb" --quantize-position 14 --quantize-normal 8 --quantize-color 16 > /dev/null
  gzip -9 -n -c "$1/q_$f.glb" > "$here/models/$f.glb.gz"
  [ -z "$2" ] || node -e 'const f=require("fs");f.writeFileSync(process.argv[2],"export default \""+f.readFileSync(process.argv[1]).toString("base64")+"\";\n")' "$1/q_$f.glb" "$2/$f.js"
done; ls -l "$here/models"
