// The paths follow the supplied 2720 × 1530 turnaround and action sheets.
// Coordinates stay in sheet space so each pose can have its own foot anchor.
const poses = {
  girl: {
    foot: [777, 874, 60, "M757 821 L790 821 L790 832 Q792 843 824 858 Q839 869 819 873 L762 869 Q749 868 757 837 Z"],
    idle: [748, 889, 610,
      'M703 307 Q698 291 719 278 Q705 292 707 305 Q730 279 785 303 Q805 311 819 301 Q817 310 802 312 Q832 332 828 359 Q824 348 820 347 Q827 359 821 380 Q822 397 839 396 Q830 404 821 397 Q831 411 820 427 L820 409 L814 419 Q812 450 774 465 L778 469 Q811 471 820 517 L833 552 L873 599 Q900 611 896 636 L887 640 L899 682 Q879 702 841 711 Q826 726 803 730 L798 766 Q797 787 790 834 Q791 843 824 858 Q839 869 819 873 L762 869 Q749 868 757 837 Q748 801 758 772 L753 741 L739 740 L730 772 Q730 791 719 844 Q712 858 735 880 Q741 893 689 889 Q677 882 684 851 L678 789 L688 727 Q651 733 627 708 L638 669 Q607 670 622 631 L625 596 Q625 574 655 515 Q667 479 704 467 Q718 464 715 453 Q703 456 695 447 L681 452 L686 442 Q660 428 668 408 L664 435 Q654 424 660 400 Q648 408 639 399 Q662 404 659 364 Q656 324 692 310 L669 312 Q682 295 703 307 Z M683 545 L657 596 L652 628 L680 563 Z M832 600 L861 622 L856 611 Z M846 710 L886 683 L896 683 Q876 703 846 710 Z M632 708 L680 718 L683 725 Q650 731 632 708 Z'],
    run: [1291, 1400, 407,
      'M1317 1119 Q1294 1124 1273 1108 L1290 1107 Q1275 1088 1255 1096 L1274 1073 Q1254 1077 1245 1050 Q1262 1068 1286 1039 Q1263 1047 1252 1037 Q1281 1044 1298 1021 Q1320 1000 1353 1008 Q1333 995 1306 1001 Q1331 988 1368 1005 Q1372 995 1359 993 Q1387 995 1388 1020 Q1401 1035 1407 1021 L1400 1034 Q1415 1046 1407 1063 L1399 1049 L1396 1074 Q1407 1110 1368 1127 L1401 1174 L1431 1171 Q1436 1145 1456 1154 Q1475 1179 1455 1188 L1410 1201 Q1389 1207 1368 1180 L1351 1231 L1358 1284 Q1348 1276 1323 1288 Q1286 1313 1244 1277 Q1212 1270 1203 1246 Q1211 1225 1232 1222 L1280 1177 L1283 1160 L1252 1168 L1214 1190 Q1183 1226 1180 1188 L1200 1173 Q1258 1118 1317 1119 Z'],
    ride: [764, 1416, 432,
      'M713 1109 Q725 1091 738 1096 Q715 1079 724 1056 L708 1055 Q722 1051 718 1025 Q724 1005 749 997 L732 997 Q744 989 755 993 L770 985 L761 997 Q789 981 819 1004 L826 999 L821 1008 Q836 1026 824 1051 L830 1055 L821 1054 Q824 1090 799 1102 L829 1137 L862 1135 Q886 1122 894 1141 L904 1143 L905 1155 L880 1160 L850 1173 L828 1169 L831 1207 Q853 1197 860 1235 L879 1290 Q906 1294 902 1319 L875 1321 Q878 1362 851 1370 Q835 1436 797 1407 L773 1381 L725 1388 L721 1370 L735 1367 L733 1344 L686 1347 Q675 1408 644 1374 Q624 1330 652 1299 Q676 1283 685 1327 L729 1319 L727 1268 L709 1261 L679 1250 L715 1167 L666 1170 Q658 1143 691 1136 Z M685 1327 L729 1319 L727 1268 L709 1261 L679 1250 L659 1296 Q679 1292 685 1327 Z M811 1172 L827 1169 L831 1205 L811 1211 Z  M686 1347 L733 1344 L735 1367 L721 1369 L675 1387 Z'],
  },
  boy: {
    foot: [776, 879, 60, "M756 822 L789 822 L790 829 Q805 825 816 842 Q846 851 839 868 Q821 889 754 866 Z"],
    idle: [747, 891, 612,
      'M704 307 Q696 295 716 280 L709 305 Q736 278 784 301 Q806 307 815 298 Q816 309 803 314 Q830 328 830 358 L824 347 Q820 364 820 382 L825 391 L814 390 L815 418 Q812 447 787 458 L802 472 L795 480 Q814 485 825 537 L850 626 L845 650 Q853 691 826 695 L816 679 L805 750 Q814 764 798 781 Q815 813 790 818 L790 829 Q805 825 816 842 Q846 851 839 868 Q821 889 754 866 L756 823 Q744 812 753 778 L749 752 L751 718 L745 726 L732 771 Q724 789 717 819 L707 829 Q734 855 734 883 Q707 904 677 879 L671 850 L682 832 Q663 814 679 774 L675 698 L661 699 L648 720 L633 717 L637 706 L628 704 L631 688 L589 727 L574 708 L588 693 L584 681 L600 666 L595 652 L629 624 Q607 570 663 508 Q681 472 702 469 L700 453 L716 449 L705 437 L692 443 L695 436 Q670 433 665 394 L651 392 Q670 390 660 365 Q657 333 694 313 L670 316 Q683 301 704 307 Z M820 654 L822 670 L815 675 Z'],
    run: [1309, 1400, 411,
      'M1308 1111 Q1292 1114 1273 1101 L1286 1098 Q1265 1092 1260 1072 L1274 1077 L1260 1052 Q1271 1065 1293 1042 L1274 1047 L1287 1032 Q1275 1030 1274 1019 Q1299 1035 1323 1009 L1307 995 Q1316 1005 1338 1001 L1358 1005 L1337 998 Q1364 993 1379 1015 L1372 990 Q1390 1000 1390 1018 Q1401 1032 1406 1019 L1401 1038 L1410 1059 L1400 1056 L1396 1079 Q1405 1107 1380 1124 L1405 1128 L1442 1110 L1453 1090 L1441 1076 L1447 1067 L1465 1075 L1453 1061 L1462 1055 L1481 1071 L1503 1064 L1499 1050 L1507 1039 L1514 1061 L1527 1052 L1531 1059 L1524 1069 L1534 1084 L1540 1072 L1545 1080 L1539 1089 L1539 1097 L1527 1106 L1530 1117 L1543 1131 L1536 1144 L1518 1132 L1501 1157 L1507 1188 L1492 1192 L1482 1168 L1471 1180 L1467 1202 L1450 1204 L1448 1198 L1432 1226 L1417 1215 L1424 1198 L1419 1189 L1431 1161 L1374 1173 L1359 1232 Q1338 1266 1255 1235 L1265 1192 L1287 1165 L1245 1166 L1207 1190 Q1200 1227 1178 1205 L1176 1183 L1198 1167 Q1242 1121 1300 1118 Z'],
  },
};

// Key out neutral paper inside the silhouettes (between spokes, fingers and hair).
// The yellow dress and the blue toy retain their color even in bright highlights.
function maskPaper(canvas, pose) {
  if (pose === 'idle' || pose === 'foot') return;
  const c = canvas.getContext('2d');
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  const rgba = pixels.data;
  for (let i = 0; i < rgba.length; i += 4) {
    if (!rgba[i+3]) continue;
    const x = (i / 4) % canvas.width;
    const y = Math.floor(i / 4 / canvas.width);
    // Keep enclosed highlights on teeth, fabric, and the ankle of each shoe.
    if (pose !== 'ride' && ((x > 212 && x < 249 && y > 48 && y < 77) || (x > 167 && x < 232 && y > 90 && y < 169))) continue;
    if (pose === 'ride' && x < 166 && y > 207 && y < 231 && rgba[i+1] > 170) {
      rgba[i+3] = 0;
      continue;
    }
    const light = Math.min(rgba[i], rgba[i+1], rgba[i+2]);
    if (light > 221 && Math.abs(rgba[i]-rgba[i+2]) < 22) {
      rgba[i+3] *= Math.max(0, (239-light)/18);
    }
  }
  c.putImageData(pixels, 0, 0);
}

// Rasterize once at a higher resolution than the on-screen figures.
function loadPoses(id, url) {
  const frames = {};
  const image = new Image();
  image.onload = () => {
    for (const [name, [x, y, height, outline]] of Object.entries(poses[id])) {
      const sprite = document.createElement('canvas');
      sprite.width = 384;
      sprite.height = 256;
      const c = sprite.getContext('2d');
      const scale = (name === "foot" ? 144 : 248) / height;
      c.setTransform(scale, 0, 0, scale, 192 - x * scale, 252 - y * scale);
      c.clip(new Path2D(outline), 'evenodd');
      c.drawImage(image, 0, 0);
      maskPaper(sprite, name);
      frames[name] = sprite;
      if (name === 'ride') {
        const portrait = document.querySelector('#ane-portrait');
        portrait?.getContext('2d').drawImage(sprite, 66, 0, 252, 256, 0, 0, 252, 256);
      }
      if (name === 'run') {
        // The airborne silhouette includes both of the original outstretched legs.
        const jump = document.createElement('canvas');
        jump.width = sprite.width;
        jump.height = sprite.height;
        const j = jump.getContext('2d');
        j.setTransform(c.getTransform());
        const legs = id === 'girl'
          ? 'M1240 1260 L1231 1295 L1199 1286 Q1186 1284 1184 1312 Q1165 1345 1182 1343 L1208 1316 L1272 1327 Q1285 1326 1301 1300 L1322 1322 L1357 1393 Q1364 1408 1382 1390 L1415 1364 Q1419 1342 1395 1350 L1373 1356 L1353 1300 L1343 1274 L1320 1263 Z'
          : 'M1268 1220 L1251 1288 L1219 1295 Q1209 1283 1195 1281 Q1174 1310 1174 1334 Q1176 1356 1190 1342 L1211 1320 L1271 1328 Q1286 1330 1301 1302 L1318 1315 L1330 1351 L1349 1364 L1361 1401 Q1386 1396 1418 1360 Q1418 1344 1398 1352 L1371 1355 L1364 1325 L1344 1292 L1322 1240 Z';
        j.save();
        j.clip(new Path2D(legs));
        j.drawImage(image, 0, 0);
        j.restore();
        j.resetTransform();
        j.drawImage(sprite, 0, 0);
        maskPaper(jump, 'jump');
        frames.jump = jump;
      }
    }
  };
  image.src = url;
  return frames;
}

const sprites = {
  girl: loadPoses('girl', './assets/girl-sheet.jpg'),
  boy: loadPoses('boy', './assets/boy-sheet.jpg'),
};

// Solve hip → knee → ankle with the toes planted during the support phase.
function drawLeg(ctx, girl, phase, far, lift) {
  const stride = Math.cos(phase);
  const recovery = Math.max(0, -Math.sin(phase));
  const hipX = far ? -3 : 3;
  const hipY = (girl ? -26 : -29) - lift;
  const ankleX = hipX + stride * 14;
  const ankleY = -4 - recovery * 13;
  const dx = ankleX - hipX, dy = ankleY - hipY;
  const bend = Math.sqrt(Math.max(0, (girl ? 14 : 16) ** 2 / (dx*dx + dy*dy) - .25));
  const kneeX = hipX + dx/2 + dy*bend;
  const kneeY = hipY + dy/2 - dx*bend;
  const ink = girl ? '#68392e' : '#1c1c30';
  const fabric = ctx.createLinearGradient(hipX-4,hipY,kneeX+4,kneeY);
  fabric.addColorStop(0, girl ? '#ad6949' : '#232534');
  fabric.addColorStop(.8, girl ? '#f5bc95' : '#50505e');
  fabric.addColorStop(1, girl ? '#e8a177' : '#373845');
  const base = far ? (girl ? '#c57e59' : '#303342') : fabric;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const border of [true, false]) {
    ctx.strokeStyle = border ? ink : base;
    ctx.lineWidth = (girl ? 6.3 : 8) + (border ? 1.25 : 0);
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY - 2);
    ctx.stroke();
  }
  ctx.strokeStyle = girl ? '#9d513652' : '#1c1c305e';
  ctx.lineWidth = .85;
  ctx.beginPath();
  ctx.moveTo(kneeX-2,kneeY-1);
  ctx.quadraticCurveTo(kneeX,kneeY+1,kneeX+1,kneeY);
  ctx.stroke();
  ctx.translate(ankleX, ankleY);
  ctx.rotate(recovery * .85);
  const foot = girl ? sprites.girl.foot : sprites.boy.foot;
  ctx.drawImage(foot, -12, -11.75, 24, 16);
  ctx.restore();
}

export function drawSheetCharacter(ctx, char, time) {
  const frames = sprites[char.id];
  if (!frames.idle) return false;
  const riding = char.id === 'girl';
  const airborne = !char.onGround;
  const moving = !riding && (airborne || Math.abs(char.vx) > 24 || char.summonTimer > 0);
  const frame = riding ? frames.ride : airborne ? frames.jump : moving ? frames.run : frames.idle;
  const girl = char.id === 'girl';
  const phase = airborne ? Math.max(-.55, Math.min(.55, char.vy/950)) : char.runCycle;
  const lift = moving && !airborne ? 2 * Math.cos(phase)**2 : 0;
  const height = riding || moving ? 79 : 82;
  const scale = height / 248;
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(char.facing * (1 + (char.scaleX-1)*.52), 1 + (char.scaleY-1)*.52);
  if (riding) {
    if (airborne) ctx.rotate(phase * .26);
    else if (char.sprintTimer > 0) ctx.rotate(-.08);
    if (Math.abs(char.vx) > 24) ctx.translate(0, -(Math.sin(char.runCycle) ** 2));
  } else if (airborne) {
    ctx.rotate(phase * .19);
  } else if (moving) {
    drawLeg(ctx, girl, phase + Math.PI, true, lift);
    drawLeg(ctx, girl, phase, false, lift);
    ctx.translate(0,-lift);
    ctx.rotate(.035 * Math.sin(phase) + (char.summonTimer > 0 ? -.14 : 0));
  } else {
    ctx.scale(1, 1 + .009*Math.sin(time*3.3 + (girl ? 0 : 1.5)));
  }
  ctx.drawImage(frame, -192*scale, -252*scale, 384*scale, 256*scale);
  if (frame === frames.idle && (char.isBlinking || char.expression === 'laugh')) {
    for (const x of [0, 6.7]) {
      ctx.fillStyle = girl ? '#edb18d' : '#f8caaa';
      ctx.beginPath();
      ctx.ellipse(x,-66.2,2.1,1.6,0,0,2*Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#482619';
      ctx.lineWidth = .58;
      ctx.beginPath();
      ctx.moveTo(x-1.6,-65.7);
      ctx.quadraticCurveTo(x,-67.3,x+1.4,-65.7);
      ctx.stroke();
    }
  }
  ctx.restore();
  return true;
}
