

((resources) => {
  'use strict';

  // Standard empty apiKey binding for Gemini Canvas auto-injection runtime
  const apiKey = "";

  const SETTINGS_KEY = 'geostory_mkm_canvas_settings_v3';
  const apiSettings = {
    geminiApiKey: '',
    textModel: 'auto',
    ttsModel: 'auto',
    ttsVoice: 'Puck',
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (typeof saved.geminiApiKey === 'string') apiSettings.geminiApiKey = saved.geminiApiKey;
      apiSettings.textModel=modelSetting(saved.textModel,'text');
      apiSettings.ttsModel=modelSetting(saved.ttsModel,'tts');
      if (typeof saved.ttsVoice === 'string') apiSettings.ttsVoice = saved.ttsVoice;
      if(saved.textModel!==apiSettings.textModel||saved.ttsModel!==apiSettings.ttsModel)localStorage.setItem(SETTINGS_KEY,JSON.stringify({...saved,textModel:apiSettings.textModel,ttsModel:apiSettings.ttsModel}));
    }
  } catch {}
  const getActiveApiKey = () => (apiSettings.geminiApiKey || apiKey || '').trim();

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Countries (100+ key nations) + Real SVG Flag Loader + World-Atlas 50m TopoJSON
  const RAW_COUNTRIES = [
    ['004','af','Afghanistan',33.9,67.7],['008','al','Albania',41.1,20.1],['012','dz','Aljazair',28.0,1.6],
    ['032','ar','Argentina',-38.4,-63.6],['051','am','Armenia',40.0,45.0],['036','au','Australia',-25.2,133.7],
    ['040','at','Austria',47.5,14.5],['031','az','Azerbaijan',40.1,47.5],['048','bh','Bahrain',26.0,50.5],
    ['050','bd','Bangladesh',23.7,90.3],['112','by','Belarus',53.7,27.9],['056','be','Belgia',50.5,4.4],
    ['070','ba','Bosnia',43.9,17.6],['076','br','Brasil',-14.2,-51.9],['096','bn','Brunei',4.5,114.7],
    ['100','bg','Bulgaria',42.7,25.5],['116','kh','Kamboja',12.5,104.9],['124','ca','Kanada',56.1,-106.3],
    ['152','cl','Chili',-35.6,-71.5],['156','cn','China',35.8,104.1],['170','co','Kolombia',4.5,-74.3],
    ['180','cd','Kongo (RD)',-4.0,21.7],['191','hr','Kroasia',45.1,15.2],['192','cu','Kuba',21.5,-77.7],
    ['196','cy','Siprus',35.1,33.4],['203','cz','Ceko',49.8,15.4],['208','dk','Denmark',56.2,9.5],
    ['262','dj','Djibouti',11.8,42.6],['818','eg','Mesir',26.8,30.8],['233','ee','Estonia',58.6,25.0],
    ['231','et','Ethiopia',9.1,40.4],['246','fi','Finlandia',61.9,25.7],['250','fr','Prancis',46.2,2.2],
    ['268','ge','Georgia',42.3,43.3],['276','de','Jerman',51.1,10.4],['300','gr','Yunani',39.0,21.8],
    ['304','gl','Greenland',71.7,-42.6],['348','hu','Hungaria',47.1,19.5],['352','is','Islandia',64.9,-19.0],
    ['356','in','India',20.6,78.9],['360','id','Indonesia',-2.5,118.0],['364','ir','Iran',32.4,53.6],
    ['368','iq','Irak',33.2,43.7],['372','ie','Irlandia',53.4,-8.2],['376','il','Israel',31.0,34.8],
    ['380','it','Italia',41.8,12.5],['392','jp','Jepang',36.2,138.2],['400','jo','Yordania',30.5,36.2],
    ['398','kz','Kazakhstan',48.0,66.9],['404','ke','Kenya',0.0,37.9],['408','kp','Korea Utara',40.3,127.5],
    ['410','kr','Korea Selatan',35.9,127.7],['414','kw','Kuwait',29.3,47.4],['418','la','Laos',19.8,102.5],
    ['428','lv','Latvia',56.8,24.6],['422','lb','Lebanon',33.8,35.8],['434','ly','Libya',26.3,17.2],
    ['440','lt','Lituania',55.1,23.8],['458','my','Malaysia',4.2,101.9],['484','mx','Meksiko',23.6,-102.5],
    ['496','mn','Mongolia',46.8,103.8],['504','ma','Maroko',31.8,-7.1],['104','mm','Myanmar',21.9,95.9],
    ['528','nl','Belanda',52.1,5.3],['554','nz','Selandia Baru',-40.9,174.9],['566','ng','Nigeria',9.0,8.6],
    ['578','no','Norwegia',60.4,8.4],['512','om','Oman',21.5,55.9],['586','pk','Pakistan',30.3,69.3],
    ['275','ps','Palestina',31.9,35.2],['591','pa','Panama',8.5,-80.7],['598','pg','Papua Nugini',-6.3,143.9],
    ['604','pe','Peru',-9.1,-75.0],['608','ph','Filipina',12.8,121.7],['616','pl','Polandia',51.9,19.1],
    ['620','pt','Portugal',39.4,-8.2],['634','qa','Qatar',25.3,51.1],['642','ro','Rumania',45.9,24.9],
    ['643','ru','Rusia',61.5,105.3],['682','sa','Arab Saudi',23.8,45.0],['688','rs','Serbia',44.0,21.0],
    ['702','sg','Singapura',1.35,103.8],['710','za','Afrika Selatan',-30.5,22.9],['724','es','Spanyol',40.4,-3.7],
    ['144','lk','Sri Lanka',7.8,80.7],['729','sd','Sudan',12.8,30.2],['752','se','Swedia',60.1,18.6],
    ['756','ch','Swiss',46.8,8.2],['760','sy','Suriah',34.8,38.9],['158','tw','Taiwan',23.7,120.9],
    ['764','th','Thailand',15.8,100.9],['626','tl','Timor Leste',-8.8,125.7],['792','tr','Turki',38.9,35.2],
    ['804','ua','Ukraina',48.3,31.1],['784','ae','Uni Emirat Arab',23.4,53.8],['826','gb','Inggris',55.3,-3.4],
    ['840','us','Amerika Serikat',39.8,-98.5],['860','uz','Uzbekistan',41.3,64.5],['862','ve','Venezuela',6.4,-66.5],
    ['704','vn','Vietnam',14.0,108.2],['887','ye','Yaman',15.5,48.5],
    // Tambahan Negara Dunia Lengkap (Afrika, Eropa, Amerika, Asia, Oseania)
    ['020','ad','Andorra',42.5,1.5],['024','ao','Angola',-11.2,17.9],['028','ag','Antigua dan Barbuda',17.1,-61.8],
    ['044','bs','Bahama',25.0,-77.4],['052','bb','Barbados',13.2,-59.5],['084','bz','Belize',17.2,-88.5],
    ['204','bj','Benin',9.3,2.3],['064','bt','Bhutan',27.5,90.4],['068','bo','Bolivia',-16.3,-63.6],
    ['072','bw','Botswana',-22.3,24.7],['854','bf','Burkina Faso',12.2,-1.6],['108','bi','Burundi',-3.4,29.9],
    ['132','cv','Tanjung Verde',16.0,-24.0],['120','cm','Kamerun',7.4,12.4],['140','cf','Afrika Tengah',6.6,20.9],
    ['148','td','Chad',15.5,18.7],['174','km','Komoro',-11.9,43.9],['178','cg','Kongo',-0.2,15.8],
    ['188','cr','Kosta Rika',9.7,-83.8],['384','ci','Pantai Gading',7.5,-5.5],['212','dm','Dominika',15.4,-61.4],
    ['214','do','Republik Dominika',18.7,-70.2],['218','ec','Ekuador',-1.8,-78.2],['222','sv','El Salvador',13.8,-88.9],
    ['226','gq','Guinea Khatulistiwa',1.7,10.3],['232','er','Eritrea',15.2,39.8],['748','sz','Eswatini',-26.5,31.5],
    ['242','fj','Fiji',-17.7,178.1],['266','ga','Gabon',-0.8,11.6],['270','gm','Gambia',13.4,-15.3],
    ['288','gh','Ghana',7.9,-1.0],['308','gd','Grenada',12.1,-61.7],['320','gt','Guatemala',15.8,-90.2],
    ['324','gn','Guinea',9.9,-9.7],['624','gw','Guinea-Bissau',11.8,-15.2],['328','gy','Guyana',4.9,-58.9],
    ['332','ht','Haiti',19.0,-72.3],['340','hn','Honduras',15.2,-86.2],['388','jm','Jamaika',18.1,-77.3],
    ['296','ki','Kiribati',1.4,173.0],['417','kg','Kirgizstan',41.2,74.8],['426','ls','Lesotho',-29.6,28.2],
    ['430','lr','Liberia',6.4,-9.4],['438','li','Liechtenstein',47.2,9.6],['442','lu','Luksemburg',49.8,6.1],
    ['450','mg','Madagaskar',-18.8,46.9],['454','mw','Malawi',-13.3,34.3],['462','mv','Maladewa',3.2,73.2],
    ['466','ml','Mali',17.6,-4.0],['470','mt','Malta',35.9,14.4],['584','mh','Kepulauan Marshall',7.1,171.2],
    ['478','mr','Mauritania',21.0,-10.9],['480','mu','Mauritius',-20.3,57.6],['583','fm','Mikronesia',7.4,150.6],
    ['498','md','Moldova',47.4,28.4],['492','mc','Monako',43.7,7.4],['499','me','Montenegro',42.7,19.4],
    ['508','mz','Mozambik',-18.7,35.5],['516','na','Namibia',-23.0,18.5],['520','nr','Nauru',-0.5,166.9],
    ['524','np','Nepal',28.4,84.1],['558','ni','Nikaragua',12.9,-85.2],['562','ne','Niger',17.6,8.1],
    ['807','mk','Makedonia Utara',41.6,21.7],['585','pw','Palau',7.5,134.6],['600','py','Paraguay',-23.4,-58.4],
    ['646','rw','Rwanda',-1.9,29.9],['659','kn','Saint Kitts dan Nevis',17.4,-62.8],['662','lc','Saint Lucia',13.9,-61.0],
    ['670','vc','Saint Vincent',13.3,-61.2],['882','ws','Samoa',-13.8,-172.1],['674','sm','San Marino',43.9,12.5],
    ['678','st','Sao Tome dan Principe',0.2,6.6],['686','sn','Senegal',14.5,-14.5],['690','sc','Seychelles',-4.7,55.5],
    ['694','sl','Sierra Leone',8.5,-11.8],['703','sk','Slowakia',48.7,19.7],['705','si','Slovenia',46.2,15.0],
    ['090','sb','Kepulauan Solomon',-9.6,160.2],['706','so','Somalia',5.2,46.2],['728','ss','Sudan Selatan',6.9,31.3],
    ['740','sr','Suriname',3.9,-56.0],['762','tj','Tajikistan',38.9,71.3],['834','tz','Tanzania',-6.4,34.9],
    ['768','tg','Togo',8.6,0.8],['776','to','Tonga',-21.2,-175.2],['780','tt','Trinidad dan Tobago',10.7,-61.2],
    ['788','tn','Tunisia',33.9,9.5],['795','tm','Turkmenistan',39.0,59.6],['798','tv','Tuvalu',-7.1,177.6],
    ['800','ug','Uganda',1.4,32.3],['858','uy','Uruguay',-32.5,-55.8],['548','vu','Vanuatu',-15.4,166.9],
    ['336','va','Vatikan',41.9,12.5],['894','zm','Zambia',-13.1,27.8],['716','zw','Zimbabwe',-19.0,29.2],
    ['344','hk','Hong Kong',22.3,114.2],['630','pr','Puerto Riko',18.2,-66.6],['732','eh','Sahara Barat',24.2,-12.9]
  ];
  const COUNTRY_BY_ISO = {}, COUNTRY_BY_A2 = {};
  RAW_COUNTRIES.forEach(([iso, alpha2, name, lat, lon]) => {
    const o = { iso, alpha2, name, lat, lon };
    COUNTRY_BY_ISO[iso] = o;
    COUNTRY_BY_A2[alpha2] = o;
  });
  function normalizeIso(raw) {
    if (raw == null) return '';
    const s = String(raw).trim(), low = s.toLowerCase();
    if (COUNTRY_BY_A2[low]) return COUNTRY_BY_A2[low].iso;
    const d = s.replace(/\D/g, '');
    return d ? d.padStart(3, '0') : '';
  }

  const flagData=resources.flags;
  const flagCache = new Map(), flagLoading = new Set();
  function getFlagBitmap(isoOrA2) {
    if (!isoOrA2) return null;
    const info = COUNTRY_BY_ISO[normalizeIso(isoOrA2)];
    const a2 = info ? info.alpha2 : String(isoOrA2).toLowerCase().trim();
    if (!a2 || a2.length < 2) return null;
    if (flagCache.has(a2)) return flagCache.get(a2);
    if (!flagLoading.has(a2)) {
      flagLoading.add(a2);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 640; c.height = 480;
        const fctx = c.getContext('2d');
        fctx.imageSmoothingEnabled = true;
        fctx.imageSmoothingQuality = 'high';
        fctx.drawImage(img, 0, 0, 640, 480);
        flagCache.set(a2, c);
        flagLoading.delete(a2);
      };
      img.onerror = () => flagLoading.delete(a2);
      img.src = flagData[a2] ? 'data:image/svg+xml;base64,'+flagData[a2] : 'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/'+a2+'.svg';
    }
    return null;
  }
  function preloadProjectFlags(proj) {
    if (!proj?.scenes) return;
    for (const sc of proj.scenes) {
      (sc.highlights || []).forEach((h) => { if (h?.iso) getFlagBitmap(h.iso); });
      (sc.assets || []).forEach((a) => {
        if (a?.iso) getFlagBitmap(a.iso);
        if (a?.flagIso) getFlagBitmap(a.flagIso);
        if (a?.isoA) getFlagBitmap(a.isoA);
        if (a?.isoB) getFlagBitmap(a.isoB);
      });
    }
  }

  const worldRingsByIso = new Map();
  let worldGeoJson = { type: 'FeatureCollection', features: [] };
  function decodeTopoJson(topo) {
    const { scale, translate } = topo.transform;
    const arcs = topo.arcs.map((arc) => {
      let x = 0, y = 0;
      return arc.map(([dx, dy]) => {
        x += dx; y += dy;
        return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
      });
    });
    const stitch = (idxs) => {
      const pts = [];
      for (const idx of idxs) {
        const a = idx >= 0 ? arcs[idx] : arcs[~idx].slice().reverse();
        for (let i = pts.length ? 1 : 0; i < a.length; i++) pts.push(a[i]);
      }
      return pts;
    };
    const features = [];
    for (const g of topo.objects.countries.geometries || []) {
      const iso = normalizeIso(g.id);
      if (!iso) continue;
      const rings = [];
      let coords = null;
      if (g.type === 'Polygon' && g.arcs?.[0]) {
        const r = stitch(g.arcs[0]);
        rings.push(r);
        coords = [r];
      } else if (g.type === 'MultiPolygon') {
        coords = [];
        for (const p of g.arcs || []) {
          if (p[0]) {
            const r = stitch(p[0]);
            rings.push(r);
            coords.push([r]);
          }
        }
      }
      if (rings.length) {
        const prev = worldRingsByIso.get(iso);
        if (prev) prev.push(...rings); else worldRingsByIso.set(iso, rings);
        features.push({ type: 'Feature', properties: { iso }, geometry: { type: g.type, coordinates: coords } });
      }
    }
    worldGeoJson = { type: 'FeatureCollection', features };
    if (globeCtrl?.onGeoLoaded) globeCtrl.onGeoLoaded(worldGeoJson);
  }
  function unpackGeo(){decodeTopoJson(resources.geo
);}




  // 33 Editorial Pictograms + 8 Detailed Top-Down Units (Vector Bitmaps)
  const PICTOGRAM_SVG = {
    oil_barrel: `<ellipse cx="64" cy="112" rx="34" ry="8" fill="#000" opacity=".4"/><rect x="32" y="20" width="64" height="88" rx="9" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><rect x="32" y="42" width="64" height="44" fill="url(#gOrange)" stroke="#090d16" stroke-width="4.5"/><rect x="28" y="37" width="72" height="9" rx="4.5" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/><rect x="28" y="82" width="72" height="9" rx="4.5" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/><rect x="38" y="26" width="10" height="76" rx="4" fill="#fff" opacity=".16"/><path d="M64 47C55 60 53 66 53 71a11 11 0 0 0 22 0c0-5-2-11-11-24z" fill="#0f172a"/><path d="M61 62c-3 4-4 7-3 10" stroke="#facc15" stroke-width="2.5" stroke-linecap="round" fill="none"/><ellipse cx="64" cy="20" rx="32" ry="7" fill="url(#gSteel)" stroke="#090d16" stroke-width="5"/><circle cx="76" cy="20" r="3.5" fill="#0f172a"/>`,
    gas_cylinder: `<ellipse cx="64" cy="112" rx="28" ry="7" fill="#000" opacity=".38"/><rect x="50" y="12" width="28" height="18" rx="4" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><rect x="58" y="17" width="12" height="6" rx="2" fill="#0f172a"/><path d="M36 42c0-15 13-17 28-17s28 2 28 17v56c0 7-6 11-13 11H49c-7 0-13-4-13-11z" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5"/><rect x="43" y="34" width="10" height="66" rx="5" fill="#fff" opacity=".22"/><path d="M64 46c-11 15-14 23-14 30a14 14 0 0 0 28 0c0-7-3-15-14-30z" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><path d="M64 59c-5 8-7 13-7 17a7 7 0 0 0 14 0c0-4-2-9-7-17z" fill="url(#gRed)"/>`,
    coal_cart: `<path d="M30 56l12-24 18 9 12-16 20 14 8 17z" fill="url(#gDark)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><path d="M44 42l8-6 6 8M72 34l8 5-4 8" stroke="#64748b" stroke-width="3" fill="none"/><polygon points="20,56 108,56 97,92 31,92" fill="url(#gWood)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><line x1="25" y1="68" x2="103" y2="68" stroke="#090d16" stroke-width="3.5"/><line x1="28" y1="80" x2="100" y2="80" stroke="#090d16" stroke-width="3.5"/><circle cx="44" cy="97" r="12" fill="url(#gSteel)" stroke="#090d16" stroke-width="5"/><circle cx="44" cy="97" r="4" fill="#090d16"/><circle cx="84" cy="97" r="12" fill="url(#gSteel)" stroke="#090d16" stroke-width="5"/><circle cx="84" cy="97" r="4" fill="#090d16"/>`,
    timber_logs: `<rect x="18" y="68" width="64" height="30" rx="15" fill="url(#gWood)" stroke="#090d16" stroke-width="5"/><circle cx="80" cy="83" r="15" fill="#fde68a" stroke="#090d16" stroke-width="5"/><circle cx="80" cy="83" r="8" fill="none" stroke="#b45309" stroke-width="2.5"/><rect x="44" y="68" width="64" height="30" rx="15" fill="#78350f" stroke="#090d16" stroke-width="5"/><circle cx="100" cy="83" r="15" fill="#fcd34d" stroke="#090d16" stroke-width="5"/><circle cx="100" cy="83" r="7" fill="none" stroke="#92400e" stroke-width="2.5"/><rect x="30" y="40" width="66" height="30" rx="15" fill="url(#gWood)" stroke="#090d16" stroke-width="5"/><circle cx="93" cy="55" r="15" fill="#fef08a" stroke="#090d16" stroke-width="5"/><circle cx="93" cy="55" r="7" fill="none" stroke="#b45309" stroke-width="2.5"/>`,
    mineral_crystal: `<polygon points="64,12 88,42 80,110 48,110 40,42" fill="url(#gCyan)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><polygon points="64,12 88,42 64,56 40,42" fill="#e0f2fe" stroke="#090d16" stroke-width="3.5"/><polygon points="64,56 88,42 80,110 64,110" fill="#0284c7" opacity=".55"/><polygon points="26,46 46,60 42,110 22,104" fill="url(#gBlue)" stroke="#090d16" stroke-width="5"/><polygon points="102,44 108,104 84,110 82,58" fill="url(#gCyan)" stroke="#090d16" stroke-width="5"/>`,
    gold_bars: `<polygon points="14,98 28,68 64,68 74,98" fill="url(#gGold)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><polygon points="28,68 64,68 58,78 24,78" fill="#fef9c3"/><polygon points="54,98 68,68 104,68 114,98" fill="url(#gGold)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><polygon points="68,68 104,68 98,78 64,78" fill="#fef9c3"/><polygon points="34,70 48,40 84,40 94,70" fill="url(#gGold)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><polygon points="48,40 84,40 78,50 44,50" fill="#fef9c3"/>`,
    money_usd: `<circle cx="64" cy="64" r="48" fill="url(#gGreen)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="37" fill="#15803d" stroke="#86efac" stroke-width="3"/><path d="M36 42a34 34 0 0 1 56 0" fill="none" stroke="#fff" stroke-width="4" opacity=".25" stroke-linecap="round"/><text x="64" y="83" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="56" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5">$</text>`,
    cargo_ship: `<rect x="44" y="30" width="24" height="26" rx="2" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><rect x="48" y="35" width="16" height="6" fill="#0284c7"/><rect x="70" y="40" width="19" height="16" fill="url(#gOrange)" stroke="#090d16" stroke-width="4"/><rect x="89" y="40" width="19" height="16" fill="url(#gBlue)" stroke="#090d16" stroke-width="4"/><rect x="75" y="28" width="22" height="12" fill="url(#gGreen)" stroke="#090d16" stroke-width="3.5"/><polygon points="14,56 116,56 104,90 24,90" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><polygon points="20,76 108,76 104,90 24,90" fill="url(#gRed)" stroke="#090d16" stroke-width="4"/><path d="M10 98q27-9 54 0t54 0" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>`,
    factory: `<circle cx="38" cy="18" r="8" fill="#cbd5e1" opacity=".8"/><circle cx="52" cy="14" r="10" fill="#e2e8f0" opacity=".75"/><rect x="24" y="24" width="18" height="42" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><rect x="50" y="32" width="16" height="34" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><polygon points="18,62 56,62 56,48 83,62 83,48 110,62 110,108 18,108" fill="url(#gOrange)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><rect x="30" y="76" width="17" height="18" rx="2" fill="#fef08a" stroke="#090d16" stroke-width="3.5"/><rect x="56" y="76" width="17" height="18" rx="2" fill="#fef08a" stroke="#090d16" stroke-width="3.5"/><rect x="82" y="76" width="17" height="18" rx="2" fill="#fef08a" stroke="#090d16" stroke-width="3.5"/>`,
    microchip: `<g stroke="url(#gGold)" stroke-width="6.5" stroke-linecap="round"><line x1="44" y1="14" x2="44" y2="30"/><line x1="64" y1="14" x2="64" y2="30"/><line x1="84" y1="14" x2="84" y2="30"/><line x1="44" y1="98" x2="44" y2="114"/><line x1="64" y1="98" x2="64" y2="114"/><line x1="84" y1="98" x2="84" y2="114"/><line x1="14" y1="44" x2="30" y2="44"/><line x1="14" y1="64" x2="30" y2="64"/><line x1="14" y1="84" x2="30" y2="84"/><line x1="98" y1="44" x2="114" y2="44"/><line x1="98" y1="64" x2="114" y2="64"/><line x1="98" y1="84" x2="114" y2="84"/></g><rect x="28" y="28" width="72" height="72" rx="11" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><rect x="42" y="42" width="44" height="44" rx="6" fill="url(#gCyan)" stroke="#090d16" stroke-width="4"/><rect x="52" y="52" width="24" height="24" rx="3" fill="#0f172a"/><circle cx="64" cy="64" r="6" fill="#fef08a"/>`,
    wheat: `<path d="M64 112V24" stroke="#a16207" stroke-width="7" stroke-linecap="round"/><ellipse cx="47" cy="44" rx="13" ry="7.5" transform="rotate(32 47 44)" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><ellipse cx="81" cy="44" rx="13" ry="7.5" transform="rotate(-32 81 44)" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><ellipse cx="45" cy="66" rx="14" ry="7.5" transform="rotate(32 45 66)" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><ellipse cx="83" cy="66" rx="14" ry="7.5" transform="rotate(-32 83 66)" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><ellipse cx="47" cy="86" rx="13" ry="7" transform="rotate(32 47 86)" fill="url(#gOrange)" stroke="#090d16" stroke-width="4"/><ellipse cx="81" cy="86" rx="13" ry="7" transform="rotate(-32 81 86)" fill="url(#gOrange)" stroke="#090d16" stroke-width="4"/><ellipse cx="64" cy="22" rx="8.5" ry="13" fill="#fef08a" stroke="#090d16" stroke-width="4"/>`,
    power_bolt: `<polygon points="75,10 28,70 59,70 49,118 100,54 69,54" fill="url(#gGold)" stroke="#090d16" stroke-width="6.5" stroke-linejoin="round"/><polygon points="71,22 40,63 62,63" fill="#fef9c3" opacity=".6"/>`,
    missile_battery: `<polygon points="18,92 110,92 105,70 32,70" fill="url(#gGreen)" stroke="#090d16" stroke-width="5.5"/><rect x="44" y="20" width="16" height="58" rx="4" transform="rotate(-32 52 52)" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><rect x="66" y="20" width="16" height="58" rx="4" transform="rotate(-32 74 52)" fill="url(#gRed)" stroke="#090d16" stroke-width="4.5"/><circle cx="36" cy="97" r="11" fill="url(#gDark)" stroke="#090d16" stroke-width="4.5"/><circle cx="64" cy="97" r="11" fill="url(#gDark)" stroke="#090d16" stroke-width="4.5"/><circle cx="92" cy="97" r="11" fill="url(#gDark)" stroke="#090d16" stroke-width="4.5"/><circle cx="36" cy="97" r="4" fill="#94a3b8"/><circle cx="64" cy="97" r="4" fill="#94a3b8"/><circle cx="92" cy="97" r="4" fill="#94a3b8"/>`,
    nuclear_warhead: `<circle cx="64" cy="64" r="48" fill="url(#gGold)" stroke="#090d16" stroke-width="6.5"/><path d="M64 64L40 24a44 44 0 0 1 48 0zM64 64h42a44 44 0 0 1-22 38zM64 64L44 102a44 44 0 0 1-22-38z" fill="#090d16"/><circle cx="64" cy="64" r="14" fill="url(#gGold)" stroke="#090d16" stroke-width="5"/><circle cx="64" cy="64" r="6.5" fill="#090d16"/>`,
    fighter_jet: `<polygon points="64,10 76,46 116,72 116,84 76,72 74,98 92,110 92,116 64,108 36,116 36,110 54,98 52,72 12,84 12,72 52,46" fill="url(#gSteel)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><ellipse cx="64" cy="39" rx="5.5" ry="13" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><line x1="64" y1="54" x2="64" y2="104" stroke="#475569" stroke-width="3"/>`,
    aircraft_carrier: `<polygon points="48,12 82,12 96,42 90,116 40,116 34,42" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><line x1="62" y1="16" x2="62" y2="112" stroke="#facc15" stroke-width="3.5" stroke-dasharray="7 5"/><rect x="76" y="44" width="13" height="30" rx="2" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/><polygon points="48,30 54,42 42,42" fill="#e2e8f0"/><polygon points="48,66 54,78 42,78" fill="#e2e8f0"/>`,
    nuclear_sub: `<ellipse cx="64" cy="68" rx="48" ry="19" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><ellipse cx="58" cy="62" rx="34" ry="6" fill="#475569" opacity=".45"/><rect x="52" y="34" width="22" height="24" rx="4" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><line x1="63" y1="22" x2="63" y2="34" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><polygon points="108,68 120,54 120,82" fill="url(#gRed)" stroke="#090d16" stroke-width="4"/>`,
    warship_modern: `<polygon points="64,10 84,46 82,116 46,116 44,46" fill="url(#gSteel)" stroke="#090d16" stroke-width="5.5"/><rect x="54" y="46" width="20" height="38" rx="3" fill="url(#gWhite)" stroke="#090d16" stroke-width="4"/><circle cx="64" cy="34" r="5" fill="#0f172a"/><rect x="54" y="92" width="20" height="16" rx="2" fill="#334155" stroke="#facc15" stroke-width="2"/>`,
    tank_modern: `<rect x="18" y="66" width="92" height="34" rx="16" fill="#1e293b" stroke="#090d16" stroke-width="5.5"/><circle cx="34" cy="83" r="8" fill="#475569" stroke="#090d16" stroke-width="3"/><circle cx="54" cy="83" r="8" fill="#475569" stroke="#090d16" stroke-width="3"/><circle cx="74" cy="83" r="8" fill="#475569" stroke="#090d16" stroke-width="3"/><circle cx="94" cy="83" r="8" fill="#475569" stroke="#090d16" stroke-width="3"/><rect x="34" y="42" width="52" height="26" rx="8" fill="url(#gGreen)" stroke="#090d16" stroke-width="5.5"/><line x1="84" y1="53" x2="118" y2="46" stroke="#090d16" stroke-width="11" stroke-linecap="round"/><line x1="84" y1="53" x2="116" y2="46" stroke="#84cc16" stroke-width="4.5" stroke-linecap="round"/>`,
    radar_dish: `<path d="M26 82a46 46 0 0 1 56-56z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5"/><path d="M36 74a34 34 0 0 1 38-38" fill="none" stroke="#94a3b8" stroke-width="3"/><line x1="56" y1="56" x2="86" y2="26" stroke="#090d16" stroke-width="6"/><circle cx="88" cy="24" r="8" fill="url(#gRed)" stroke="#090d16" stroke-width="3.5"/><path d="M96 14a16 16 0 0 1 16 16" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><polygon points="42,82 70,82 80,112 32,112" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/>`,
    soldier_helmet: `<path d="M20 72c0-38 21-52 44-52s44 14 44 52l6 8H14z" fill="url(#gGreen)" stroke="#090d16" stroke-width="5.5"/><path d="M26 56h76" stroke="#1e293b" stroke-width="7"/><rect x="48" y="46" width="32" height="16" rx="4" fill="url(#gDark)" stroke="#090d16" stroke-width="3.5"/><path d="M38 80l8 24q18 9 36 0l8-24" fill="none" stroke="#090d16" stroke-width="6"/>`,
    drone_uav: `<line x1="16" y1="64" x2="112" y2="64" stroke="#090d16" stroke-width="14" stroke-linecap="round"/><line x1="16" y1="64" x2="112" y2="64" stroke="url(#gWhite)" stroke-width="6" stroke-linecap="round"/><ellipse cx="64" cy="64" rx="14" ry="40" fill="url(#gSteel)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="38" r="7" fill="url(#gRed)" stroke="#090d16" stroke-width="2.5"/><polygon points="48,104 64,92 80,104" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/>`,
    base_star: `<circle cx="64" cy="64" r="48" fill="url(#gRed)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="38" fill="none" stroke="#fca5a5" stroke-width="2.5"/><polygon points="64,24 75,49 103,52 82,70 88,97 64,83 40,97 46,70 25,52 53,49" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/>`,
    human_silhouette: `<circle cx="64" cy="29" r="16" fill="url(#gWhite)" stroke="#090d16" stroke-width="6"/><path d="M36 112l4-48c0-13 11-17 24-17s24 4 24 17l4 48z" fill="url(#gWhite)" stroke="#090d16" stroke-width="6" stroke-linejoin="round"/>`,
    capitol_building: `<rect x="61" y="12" width="6" height="14" fill="url(#gGold)" stroke="#090d16" stroke-width="2.5"/><path d="M38 52c0-24 52-24 52 0z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5"/><rect x="22" y="52" width="84" height="12" rx="2" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><rect x="28" y="64" width="72" height="34" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><g stroke="#64748b" stroke-width="5"><line x1="40" y1="66" x2="40" y2="96"/><line x1="56" y1="66" x2="56" y2="96"/><line x1="72" y1="66" x2="72" y2="96"/><line x1="88" y1="66" x2="88" y2="96"/></g><rect x="16" y="98" width="96" height="13" rx="3" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/>`,
    treaty_doc: `<rect x="24" y="14" width="80" height="100" rx="8" fill="#fef3c7" stroke="#090d16" stroke-width="5.5"/><rect x="24" y="14" width="80" height="18" rx="6" fill="#fde68a" stroke="#090d16" stroke-width="4"/><line x1="38" y1="44" x2="90" y2="44" stroke="#334155" stroke-width="5" stroke-linecap="round"/><line x1="38" y1="58" x2="84" y2="58" stroke="#334155" stroke-width="5" stroke-linecap="round"/><line x1="38" y1="72" x2="66" y2="72" stroke="#334155" stroke-width="5" stroke-linecap="round"/><polygon points="78,94 74,116 84,110 94,116 90,94" fill="url(#gRed)" stroke="#090d16" stroke-width="3"/><circle cx="84" cy="88" r="14" fill="url(#gRed)" stroke="#090d16" stroke-width="4"/><circle cx="84" cy="88" r="7" fill="url(#gGold)"/>`,
    protest_fist: `<circle cx="64" cy="64" r="48" fill="url(#gRed)" stroke="#090d16" stroke-width="6"/><path d="M44 76V46q0-9 9-9h24q9 0 9 11v22q0 11-11 13v13H51V85q-7-2-7-9z" fill="url(#gGold)" stroke="#090d16" stroke-width="5"/><line x1="55" y1="38" x2="55" y2="56" stroke="#090d16" stroke-width="3.5"/><line x1="65" y1="38" x2="65" y2="56" stroke="#090d16" stroke-width="3.5"/><line x1="75" y1="38" x2="75" y2="56" stroke="#090d16" stroke-width="3.5"/>`,
    cyber_gears: `<circle cx="50" cy="54" r="27" fill="url(#gBlue)" stroke="#090d16" stroke-width="6" stroke-dasharray="11 5"/><circle cx="50" cy="54" r="12" fill="#e0f2fe" stroke="#090d16" stroke-width="4"/><circle cx="84" cy="84" r="21" fill="url(#gCyan)" stroke="#090d16" stroke-width="5.5" stroke-dasharray="9 4"/><circle cx="84" cy="84" r="8" fill="#fff" stroke="#090d16" stroke-width="4"/>`,
    infinity_3d: `<path d="M34 64c0-23 19-23 30 0s30 23 30 0-19-23-30 0-30 23-30 0z" fill="none" stroke="#090d16" stroke-width="23"/><path d="M34 64c0-23 19-23 30 0s30 23 30 0-19-23-30 0-30 23-30 0z" fill="none" stroke="url(#gWhite)" stroke-width="11"/>`,
    warning_alert: `<polygon points="64,14 116,106 12,106" fill="url(#gGold)" stroke="#090d16" stroke-width="6.5" stroke-linejoin="round"/><rect x="57" y="44" width="14" height="33" rx="5" fill="#090d16"/><circle cx="64" cy="89" r="7.5" fill="#090d16"/>`,
    anchor_port: `<circle cx="64" cy="26" r="11" fill="none" stroke="#090d16" stroke-width="11"/><circle cx="64" cy="26" r="11" fill="none" stroke="url(#gCyan)" stroke-width="6"/><line x1="64" y1="37" x2="64" y2="104" stroke="#090d16" stroke-width="12" stroke-linecap="round"/><line x1="64" y1="37" x2="64" y2="104" stroke="url(#gWhite)" stroke-width="6.5" stroke-linecap="round"/><line x1="38" y1="54" x2="90" y2="54" stroke="#090d16" stroke-width="12" stroke-linecap="round"/><line x1="38" y1="54" x2="90" y2="54" stroke="url(#gWhite)" stroke-width="6.5" stroke-linecap="round"/><path d="M24 76c0 30 80 30 80 0" fill="none" stroke="#090d16" stroke-width="12" stroke-linecap="round"/><path d="M24 76c0 30 80 30 80 0" fill="none" stroke="url(#gCyan)" stroke-width="6.5" stroke-linecap="round"/>`,
    volcano: `<circle cx="58" cy="24" r="11" fill="#94a3b8" stroke="#090d16" stroke-width="3.5"/><circle cx="72" cy="18" r="13" fill="#cbd5e1" stroke="#090d16" stroke-width="3.5"/><polygon points="14,110 48,40 80,40 114,110" fill="url(#gStone)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><polygon points="48,40 64,40 52,110 14,110" fill="#000" opacity=".22"/><path d="M48 42l8 30 8-18 9 26 7-38z" fill="url(#gOrange)" stroke="#090d16" stroke-width="3"/><ellipse cx="64" cy="40" rx="16" ry="5" fill="#ef4444" stroke="#090d16" stroke-width="3"/>`,
    skull_casualty: `<path d="M30 56c0-30 68-30 68 0 0 17-10 25-15 30v18H45V86c-5-5-15-13-15-30z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5"/><circle cx="49" cy="59" r="10" fill="#090d16"/><circle cx="79" cy="59" r="10" fill="#090d16"/><polygon points="64,68 58,79 70,79" fill="#090d16"/><line x1="56" y1="90" x2="56" y2="104" stroke="#090d16" stroke-width="4"/><line x1="64" y1="90" x2="64" y2="104" stroke="#090d16" stroke-width="4"/><line x1="72" y1="90" x2="72" y2="104" stroke="#090d16" stroke-width="4"/>`,
    // 12 Elemen Strategis Geopolitik, Militer, Ekonomi & Geografi (Full 3D Illustrated)
    satellite: `<rect x="10" y="44" width="38" height="32" rx="3" fill="url(#gBlue)" stroke="#090d16" stroke-width="4.5"/><rect x="80" y="44" width="38" height="32" rx="3" fill="url(#gBlue)" stroke="#090d16" stroke-width="4.5"/><g stroke="#bae6fd" stroke-width="2"><line x1="23" y1="45" x2="23" y2="75"/><line x1="36" y1="45" x2="36" y2="75"/><line x1="11" y1="60" x2="47" y2="60"/><line x1="93" y1="45" x2="93" y2="75"/><line x1="106" y1="45" x2="106" y2="75"/><line x1="81" y1="60" x2="117" y2="60"/></g><rect x="48" y="38" width="32" height="44" rx="5" fill="url(#gGold)" stroke="#090d16" stroke-width="5"/><rect x="55" y="46" width="18" height="22" rx="3" fill="url(#gDark)"/><path d="M50 92a14 14 0 0 0 28 0z" fill="url(#gWhite)" stroke="#090d16" stroke-width="4"/><path d="M46 106q18 10 36 0" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/><path d="M54 114q10 6 20 0" fill="none" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round"/>`,
    air_defense: `<path d="M18 44a48 48 0 0 1 92 0" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-dasharray="8 6" stroke-linecap="round"/><rect x="16" y="76" width="96" height="22" rx="5" fill="url(#gGreen)" stroke="#090d16" stroke-width="5"/><rect x="86" y="64" width="24" height="22" rx="4" fill="url(#gGreen)" stroke="#090d16" stroke-width="4.5"/><rect x="94" y="69" width="12" height="9" rx="2" fill="#38bdf8"/><g transform="rotate(-35 56 64)"><rect x="26" y="48" width="56" height="13" rx="3" fill="url(#gWhite)" stroke="#090d16" stroke-width="4"/><polygon points="82,48 94,54.5 82,61" fill="url(#gRed)" stroke="#090d16" stroke-width="3"/><rect x="22" y="64" width="56" height="13" rx="3" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/><polygon points="78,64 90,70.5 78,77" fill="url(#gRed)" stroke="#090d16" stroke-width="3"/></g><circle cx="34" cy="100" r="10" fill="url(#gDark)" stroke="#090d16" stroke-width="4"/><circle cx="62" cy="100" r="10" fill="url(#gDark)" stroke="#090d16" stroke-width="4"/><circle cx="94" cy="100" r="10" fill="url(#gDark)" stroke="#090d16" stroke-width="4"/>`,
    naval_base: `<polygon points="64,12 110,32 102,90 64,116 26,90 18,32" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><polygon points="64,20 102,37 95,86 64,108 33,86 26,37" fill="none" stroke="#7dd3fc" stroke-width="3"/><circle cx="64" cy="39" r="7" fill="none" stroke="#fff" stroke-width="5"/><line x1="64" y1="46" x2="64" y2="90" stroke="#fff" stroke-width="6" stroke-linecap="round"/><line x1="46" y1="58" x2="82" y2="58" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><path d="M38 74c0 22 52 22 52 0" fill="none" stroke="#facc15" stroke-width="6" stroke-linecap="round"/>`,
    air_base: `<polygon points="64,12 110,32 102,90 64,116 26,90 18,32" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><rect x="52" y="22" width="24" height="84" rx="3" fill="#334155" stroke="#64748b" stroke-width="2"/><line x1="64" y1="28" x2="64" y2="100" stroke="#facc15" stroke-width="3.5" stroke-dasharray="8 6"/><polygon points="64,32 73,56 98,69 98,76 73,67 71,85 84,94 64,89 44,94 57,85 55,67 30,76 30,69 55,56" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/>`,
    oil_rig: `<line x1="34" y1="104" x2="40" y2="66" stroke="#090d16" stroke-width="11"/><line x1="34" y1="104" x2="40" y2="66" stroke="url(#gSteel)" stroke-width="6"/><line x1="94" y1="104" x2="88" y2="66" stroke="#090d16" stroke-width="11"/><line x1="94" y1="104" x2="88" y2="66" stroke="url(#gSteel)" stroke-width="6"/><line x1="37" y1="86" x2="91" y2="86" stroke="#64748b" stroke-width="4.5"/><rect x="20" y="54" width="88" height="16" rx="4" fill="url(#gOrange)" stroke="#090d16" stroke-width="5"/><rect x="24" y="42" width="24" height="12" rx="2" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><polygon points="52,54 64,18 76,54" fill="none" stroke="#090d16" stroke-width="8"/><polygon points="52,54 64,18 76,54" fill="none" stroke="url(#gWhite)" stroke-width="4"/><line x1="56" y1="40" x2="72" y2="40" stroke="#e2e8f0" stroke-width="3"/><path d="M96 36c-6 8-8 12-8 16a8 8 0 0 0 16 0c0-4-2-8-8-16z" fill="url(#gGold)" stroke="#090d16" stroke-width="3"/><path d="M12 106q26-9 52 0t52 0" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>`,
    nuclear_plant: `<circle cx="44" cy="24" r="10" fill="#e2e8f0" stroke="#090d16" stroke-width="3"/><circle cx="58" cy="18" r="12" fill="#f8fafc" stroke="#090d16" stroke-width="3"/><circle cx="76" cy="26" r="9" fill="#cbd5e1" stroke="#090d16" stroke-width="3"/><path d="M20 106q10-28 8-62h34q-2 34 8 62z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5"/><path d="M62 106q8-22 6-48h30q-2 26 8 48z" fill="url(#gSteel)" stroke="#090d16" stroke-width="5"/><circle cx="45" cy="78" r="12" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5"/><circle cx="45" cy="78" r="4.5" fill="#090d16"/><rect x="14" y="102" width="100" height="10" rx="3" fill="url(#gDark)" stroke="#090d16" stroke-width="3.5"/>`,
    submarine_cable: `<path d="M12 78q26-34 52 0t52 0" fill="none" stroke="#090d16" stroke-width="18" stroke-linecap="round"/><path d="M12 78q26-34 52 0t52 0" fill="none" stroke="url(#gBlue)" stroke-width="11" stroke-linecap="round"/><path d="M12 78q26-34 52 0t52 0" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-dasharray="10 9" stroke-linecap="round"/><circle cx="24" cy="67" r="9" fill="url(#gCyan)" stroke="#090d16" stroke-width="4"/><circle cx="104" cy="84" r="9" fill="url(#gCyan)" stroke="#090d16" stroke-width="4"/><path d="M18 34q46-12 92 0" fill="none" stroke="#38bdf8" stroke-width="4" opacity=".65" stroke-linecap="round"/>`,
    bank_vault: `<polygon points="64,14 114,42 14,42" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><circle cx="64" cy="31" r="6" fill="url(#gGold)" stroke="#090d16" stroke-width="2.5"/><rect x="24" y="42" width="80" height="50" fill="url(#gDark)"/><rect x="28" y="44" width="13" height="48" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><rect x="57.5" y="44" width="13" height="48" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><rect x="87" y="44" width="13" height="48" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><rect x="16" y="92" width="96" height="12" rx="3" fill="url(#gGold)" stroke="#090d16" stroke-width="4.5"/><rect x="10" y="104" width="108" height="10" rx="3" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/>`,
    sanction_lock: `<circle cx="64" cy="64" r="48" fill="url(#gRed)" stroke="#090d16" stroke-width="6"/><path d="M46 58V44a18 18 0 0 1 36 0v14" fill="none" stroke="#090d16" stroke-width="13" stroke-linecap="round"/><path d="M46 58V44a18 18 0 0 1 36 0v14" fill="none" stroke="url(#gWhite)" stroke-width="6.5" stroke-linecap="round"/><rect x="38" y="56" width="52" height="38" rx="8" fill="url(#gGold)" stroke="#090d16" stroke-width="5"/><circle cx="64" cy="72" r="6" fill="#090d16"/><rect x="61.5" y="75" width="5" height="11" rx="2" fill="#090d16"/>`,
    trade_route: `<rect x="16" y="34" width="46" height="30" rx="3" fill="url(#gOrange)" stroke="#090d16" stroke-width="4.5"/><rect x="66" y="34" width="46" height="30" rx="3" fill="url(#gBlue)" stroke="#090d16" stroke-width="4.5"/><rect x="30" y="66" width="68" height="30" rx="3" fill="url(#gGreen)" stroke="#090d16" stroke-width="4.5"/><g stroke="#090d16" stroke-width="2.5" opacity=".45"><line x1="28" y1="36" x2="28" y2="62"/><line x1="40" y1="36" x2="40" y2="62"/><line x1="52" y1="36" x2="52" y2="62"/><line x1="78" y1="36" x2="78" y2="62"/><line x1="90" y1="36" x2="90" y2="62"/><line x1="102" y1="36" x2="102" y2="62"/><line x1="46" y1="68" x2="46" y2="94"/><line x1="64" y1="68" x2="64" y2="94"/><line x1="82" y1="68" x2="82" y2="94"/></g><rect x="14" y="98" width="100" height="10" rx="4" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/>`,
    refugee_camp: `<ellipse cx="64" cy="108" rx="50" ry="9" fill="#000" opacity=".42"/><polygon points="56,98 86,44 114,98" fill="url(#gTent)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><polygon points="86,44 114,98 94,98" fill="#cbd5e1"/><polygon points="78,98 86,74 94,98" fill="#0f172a"/><polygon points="14,102 48,32 86,102" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><polygon points="48,32 86,102 62,102" fill="#cbd5e1"/><polygon points="36,102 48,66 60,102" fill="#1e293b" stroke="#090d16" stroke-width="3.5"/><polygon points="43,102 48,78 53,102" fill="#facc15" opacity=".75"/><rect x="44" y="45" width="8" height="18" rx="1.5" fill="#dc2626"/><rect x="39" y="50" width="18" height="8" rx="1.5" fill="#dc2626"/><line x1="48" y1="26" x2="48" y2="34" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><line x1="12" y1="102" x2="116" y2="102" stroke="#090d16" stroke-width="4" stroke-linecap="round"/>`,
    water_dam: `<rect x="20" y="24" width="88" height="22" rx="4" fill="url(#gBlue)" stroke="#090d16" stroke-width="4.5"/><polygon points="16,38 112,38 100,102 28,102" fill="url(#gSteel)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><rect x="34" y="48" width="14" height="50" rx="4" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><rect x="57" y="48" width="14" height="50" rx="4" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><rect x="80" y="48" width="14" height="50" rx="4" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><path d="M14 104q25-9 50 0t50 0" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/><path d="M24 102q18-6 36 0t36 0" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>`,
    // Organisasi & Blok Internasional
    un_emblem: `<circle cx="64" cy="64" r="48" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="42" fill="none" stroke="#bae6fd" stroke-width="2.5"/><circle cx="64" cy="58" r="24" fill="none" stroke="#fff" stroke-width="3.2"/><ellipse cx="64" cy="58" rx="11" ry="24" fill="none" stroke="#fff" stroke-width="2.5"/><line x1="40" y1="58" x2="88" y2="58" stroke="#fff" stroke-width="2.5"/><path d="M28 76c10 24 62 24 72 0" fill="none" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>`,
    nato_emblem: `<circle cx="64" cy="64" r="48" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="32" fill="none" stroke="#93c5fd" stroke-width="3"/><polygon points="64,16 73,55 112,64 73,73 64,112 55,73 16,64 55,55" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><polygon points="64,16 73,55 64,64" fill="#cbd5e1"/>`,
    eu_emblem: `<circle cx="64" cy="64" r="48" fill="#1e3a8a" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="42" fill="none" stroke="#facc15" stroke-width="2.5"/><circle cx="64" cy="64" r="28" fill="none" stroke="url(#gGold)" stroke-width="8" stroke-dasharray="5 9.6"/><text x="64" y="71" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="#fef08a">EU</text>`,
    asean_emblem: `<circle cx="64" cy="64" r="48" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="38" fill="#fff"/><circle cx="64" cy="64" r="33" fill="url(#gRed)"/><path d="M50 38c6 18 6 34 0 52M64 36v56M78 38c-6 18-6 34 0 52" fill="none" stroke="url(#gGold)" stroke-width="5.5" stroke-linecap="round"/><rect x="46" y="60" width="36" height="8" rx="3" fill="url(#gGold)" stroke="#090d16" stroke-width="2"/>`,
    brics_emblem: `<circle cx="64" cy="64" r="48" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="41" fill="none" stroke="url(#gGold)" stroke-width="4.5"/><text x="64" y="73" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="25" fill="url(#gGold)">BRICS</text>`,
    opec_emblem: `<circle cx="64" cy="64" r="48" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="41" fill="none" stroke="url(#gOrange)" stroke-width="4"/><path d="M64 24c-19 25-23 37-23 48a23 23 0 0 0 46 0c0-11-4-23-23-48z" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><path d="M56 64c-2 6-1 12 3 15" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
    // Diplomasi & Relasi Antarnegara
    handshake: `<rect x="8" y="42" width="22" height="36" rx="4" fill="url(#gBlue)" stroke="#090d16" stroke-width="4.5"/><rect x="98" y="42" width="22" height="36" rx="4" fill="url(#gRed)" stroke="#090d16" stroke-width="4.5"/><path d="M26 52l22-14 18 11 16-11 20 14-10 34-26-5-16 11-24-12z" fill="url(#gGold)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><line x1="54" y1="54" x2="74" y2="74" stroke="#090d16" stroke-width="4" stroke-linecap="round"/><line x1="46" y1="62" x2="64" y2="80" stroke="#090d16" stroke-width="4" stroke-linecap="round"/>`,
    broken_handshake: `<path d="M12 60l24-18 18 12-10 30-32-6z" fill="url(#gOrange)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><path d="M116 60L92 42 74 54l10 30 32-6z" fill="url(#gRed)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><polygon points="66,18 52,58 64,58 56,106 78,56 65,56" fill="url(#gGold)" stroke="#090d16" stroke-width="4" stroke-linejoin="round"/>`,
    chess_piece: `<circle cx="64" cy="28" r="16" fill="url(#gWhite)" stroke="#090d16" stroke-width="5"/><rect x="46" y="42" width="36" height="9" rx="4" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><path d="M44 92l8-42h24l8 42z" fill="url(#gSteel)" stroke="#090d16" stroke-width="5"/><rect x="30" y="92" width="68" height="16" rx="5" fill="url(#gGold)" stroke="#090d16" stroke-width="5"/>`,
    domino_effect: `<rect x="16" y="34" width="24" height="68" rx="5" transform="rotate(-22 28 68)" fill="url(#gRed)" stroke="#090d16" stroke-width="4.5"/><rect x="50" y="30" width="24" height="68" rx="5" transform="rotate(-10 62 64)" fill="url(#gOrange)" stroke="#090d16" stroke-width="4.5"/><rect x="86" y="32" width="24" height="68" rx="5" fill="url(#gGold)" stroke="#090d16" stroke-width="4.5"/><circle cx="98" cy="50" r="4" fill="#090d16"/><circle cx="98" cy="82" r="4" fill="#090d16"/>`,
    shield_defense: `<path d="M64 12l44 18v32c0 30-19 46-44 54-25-8-44-24-44-54V30z" fill="url(#gBlue)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><path d="M64 20l36 14v27c0 24-15 37-36 45z" fill="#0284c7" opacity=".45"/><polyline points="45,64 59,78 85,48" fill="none" stroke="#090d16" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><polyline points="45,64 59,78 85,48" fill="none" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    crossed_swords: `<line x1="22" y1="22" x2="106" y2="106" stroke="#090d16" stroke-width="15" stroke-linecap="round"/><line x1="22" y1="22" x2="106" y2="106" stroke="url(#gWhite)" stroke-width="8" stroke-linecap="round"/><line x1="106" y1="22" x2="22" y2="106" stroke="#090d16" stroke-width="15" stroke-linecap="round"/><line x1="106" y1="22" x2="22" y2="106" stroke="url(#gWhite)" stroke-width="8" stroke-linecap="round"/><line x1="20" y1="86" x2="42" y2="108" stroke="url(#gGold)" stroke-width="8" stroke-linecap="round"/><line x1="108" y1="86" x2="86" y2="108" stroke="url(#gGold)" stroke-width="8" stroke-linecap="round"/>`,
    peace_dove: `<path d="M18 76c12-30 34-40 58-28 9-14 22-18 34-10-4 15-16 24-27 26 5 18-9 37-34 39-16 2-27-9-31-27z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><path d="M36 56c12-16 28-20 40-10" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/><circle cx="91" cy="44" r="3.5" fill="#090d16"/><path d="M102 46l12 6" stroke="url(#gGreen)" stroke-width="4" stroke-linecap="round"/>`,
    // Intelijen, Siber & Teknologi
    spy_eye: `<path d="M10 64q54-46 108 0-54 46-108 0z" fill="url(#gDark)" stroke="#090d16" stroke-width="6"/><path d="M18 64q46-36 92 0-46 36-92 0z" fill="none" stroke="#38bdf8" stroke-width="3.5"/><circle cx="64" cy="64" r="22" fill="url(#gCyan)" stroke="#090d16" stroke-width="4"/><circle cx="64" cy="64" r="10" fill="#020617"/><circle cx="71" cy="56" r="4" fill="#fff"/>`,
    secret_file: `<rect x="24" y="14" width="80" height="100" rx="7" fill="#fef3c7" stroke="#090d16" stroke-width="5.5"/><rect x="36" y="30" width="56" height="10" rx="2" fill="#0f172a"/><rect x="36" y="48" width="44" height="8" rx="2" fill="#334155"/><rect x="32" y="68" width="64" height="24" rx="4" fill="url(#gRed)" stroke="#090d16" stroke-width="3.5"/><text x="64" y="85" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="13" fill="#fff">SECRET</text>`,
    hacker_cyber: `<rect x="18" y="24" width="92" height="62" rx="7" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><rect x="25" y="31" width="78" height="48" rx="3" fill="#020617" stroke="#a855f7" stroke-width="3"/><polygon points="10,90 118,90 108,104 20,104" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><text x="64" y="63" text-anchor="middle" font-family="monospace" font-weight="900" font-size="25" fill="#22d3ee">&lt;/&gt;</text>`,
    ai_brain: `<circle cx="64" cy="64" r="46" fill="url(#gPurple)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="38" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-dasharray="6 5"/><line x1="44" y1="48" x2="84" y2="48" stroke="#e9d5ff" stroke-width="3.5"/><line x1="44" y1="48" x2="64" y2="82" stroke="#e9d5ff" stroke-width="3.5"/><line x1="84" y1="48" x2="64" y2="82" stroke="#e9d5ff" stroke-width="3.5"/><circle cx="44" cy="48" r="9" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><circle cx="84" cy="48" r="9" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/><circle cx="64" cy="82" r="9" fill="url(#gGold)" stroke="#090d16" stroke-width="3"/>`,
    gps_jamming: `<circle cx="64" cy="64" r="44" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="64" r="34" fill="none" stroke="#ef4444" stroke-width="5" stroke-dasharray="9 6"/><circle cx="64" cy="64" r="15" fill="url(#gRed)" stroke="#090d16" stroke-width="3.5"/><line x1="22" y1="22" x2="106" y2="106" stroke="#090d16" stroke-width="12" stroke-linecap="round"/><line x1="22" y1="22" x2="106" y2="106" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>`,
    tower_5g: `<polygon points="64,28 38,110 90,110" fill="none" stroke="#090d16" stroke-width="11" stroke-linejoin="round"/><polygon points="64,28 38,110 90,110" fill="none" stroke="url(#gWhite)" stroke-width="5.5" stroke-linejoin="round"/><line x1="47" y1="78" x2="81" y2="78" stroke="url(#gWhite)" stroke-width="5"/><line x1="54" y1="56" x2="74" y2="56" stroke="url(#gWhite)" stroke-width="4.5"/><circle cx="64" cy="24" r="9" fill="url(#gRed)" stroke="#090d16" stroke-width="3.5"/><path d="M38 40a30 30 0 0 1 0-30M90 10a30 30 0 0 1 0 30" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>`,
    // Ekonomi, Mata Uang, Komoditas & Kemanusiaan
    yuan_coin: `<circle cx="64" cy="64" r="48" fill="url(#gRed)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="38" fill="none" stroke="url(#gGold)" stroke-width="3.5"/><text x="64" y="83" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="54" fill="url(#gGold)" stroke="#090d16" stroke-width="3">¥</text>`,
    euro_coin: `<circle cx="64" cy="64" r="48" fill="url(#gBlue)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="38" fill="none" stroke="url(#gGold)" stroke-width="3.5"/><text x="64" y="83" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="54" fill="url(#gGold)" stroke="#090d16" stroke-width="3">€</text>`,
    ruble_coin: `<circle cx="64" cy="64" r="48" fill="url(#gDark)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="38" fill="none" stroke="url(#gCyan)" stroke-width="3.5"/><text x="64" y="83" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="52" fill="url(#gWhite)" stroke="#090d16" stroke-width="3">₽</text>`,
    lithium_battery: `<rect x="46" y="12" width="36" height="14" rx="4" fill="url(#gSteel)" stroke="#090d16" stroke-width="4.5"/><rect x="30" y="24" width="68" height="88" rx="9" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><rect x="40" y="36" width="48" height="18" rx="3" fill="url(#gGreen)"/><rect x="40" y="60" width="48" height="18" rx="3" fill="url(#gGreen)"/><rect x="40" y="84" width="48" height="18" rx="3" fill="#86efac"/><polygon points="68,38 52,66 64,66 59,90 77,60 65,60" fill="url(#gGold)" stroke="#090d16" stroke-width="3"/>`,
    nickel_ore: `<polygon points="18,94 38,38 76,24 110,56 100,100 40,106" fill="url(#gSteel)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><polygon points="38,38 76,24 68,66 32,68" fill="#cbd5e1"/><polygon points="76,24 110,56 68,66" fill="#475569"/><polygon points="58,64 72,56 76,74 60,82" fill="url(#gCyan)" stroke="#090d16" stroke-width="3"/>`,
    palm_oil: `<path d="M64 110c-2-24-2-44 0-62" stroke="#090d16" stroke-width="13" stroke-linecap="round"/><path d="M64 110c-2-24-2-44 0-62" stroke="url(#gWood)" stroke-width="7.5" stroke-linecap="round"/><path d="M64 50c-24-20-42-10-48 6 16-3 31 1 48 10zM64 50c24-20 42-10 48 6-16-3-31 1-48 10zM64 46c-16-26-3-38 0-40 3 2 16 14 0 40z" fill="url(#gGreen)" stroke="#090d16" stroke-width="4" stroke-linejoin="round"/><circle cx="56" cy="58" r="7" fill="url(#gOrange)" stroke="#090d16" stroke-width="2.5"/><circle cx="72" cy="58" r="7" fill="url(#gOrange)" stroke="#090d16" stroke-width="2.5"/>`,
    inflation_chart: `<rect x="14" y="18" width="100" height="92" rx="10" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><polyline points="26,92 50,74 70,82 98,34" fill="none" stroke="url(#gRed)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="104,26 84,32 98,48" fill="url(#gRed)" stroke="#090d16" stroke-width="2.5"/>`,
    aid_package: `<rect x="20" y="30" width="88" height="74" rx="9" fill="url(#gWhite)" stroke="#090d16" stroke-width="5.5"/><rect x="20" y="30" width="88" height="16" rx="6" fill="#cbd5e1" stroke="#090d16" stroke-width="4"/><rect x="55" y="52" width="18" height="42" rx="3" fill="url(#gRed)" stroke="#090d16" stroke-width="3"/><rect x="43" y="64" width="42" height="18" rx="3" fill="url(#gRed)" stroke="#090d16" stroke-width="3"/>`,
    hospital_cross: `<circle cx="64" cy="64" r="48" fill="url(#gRed)" stroke="#090d16" stroke-width="6"/><rect x="52" y="32" width="24" height="64" rx="4" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/><rect x="32" y="52" width="64" height="24" rx="4" fill="url(#gWhite)" stroke="#090d16" stroke-width="3.5"/>`,
    ballot_box: `<rect x="20" y="48" width="88" height="60" rx="7" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5"/><rect x="36" y="54" width="56" height="8" rx="3" fill="#020617"/><rect x="42" y="16" width="44" height="42" rx="4" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><polyline points="52,36 60,44 76,28" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    crown_power: `<polygon points="16,88 24,34 48,60 64,22 80,60 104,34 112,88" fill="url(#gGold)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><rect x="16" y="88" width="96" height="16" rx="5" fill="url(#gOrange)" stroke="#090d16" stroke-width="5"/><circle cx="64" cy="74" r="7" fill="url(#gRed)" stroke="#090d16" stroke-width="2.5"/><circle cx="38" cy="78" r="5" fill="url(#gCyan)" stroke="#090d16" stroke-width="2"/><circle cx="90" cy="78" r="5" fill="url(#gCyan)" stroke="#090d16" stroke-width="2"/>`,
    // Sejarah, Peradaban, Agama, Rempah & Maritim Klasik
    islam_crescent: `<circle cx="64" cy="64" r="48" fill="url(#gGreen)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="39" fill="none" stroke="#86efac" stroke-width="2.5"/><path d="M68 29a31 31 0 1 0 22 53 25 25 0 1 1-22-53z" fill="url(#gGold)" stroke="#090d16" stroke-width="4" stroke-linejoin="round"/><polygon points="82,42 86,52 97,53 89,60 91,71 82,65 73,71 75,60 67,53 78,52" fill="url(#gGold)" stroke="#090d16" stroke-width="3" stroke-linejoin="round"/>`,
    mosque_dome: `<rect x="20" y="28" width="12" height="76" rx="3" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><polygon points="26,14 18,28 34,28" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5"/><rect x="96" y="28" width="12" height="76" rx="3" fill="url(#gWhite)" stroke="#090d16" stroke-width="4.5"/><polygon points="102,14 94,28 110,28" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5"/><path d="M36 66c0-26 28-36 28-44 0 8 28 18 28 44z" fill="url(#gGold)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><rect x="34" y="66" width="60" height="38" rx="3" fill="url(#gGreen)" stroke="#090d16" stroke-width="5"/><path d="M54 104V82a10 10 0 0 1 20 0v22z" fill="#090d16"/><rect x="14" y="102" width="100" height="10" rx="3" fill="url(#gSteel)" stroke="#090d16" stroke-width="4"/>`,
    spice_clove: `<ellipse cx="64" cy="96" rx="44" ry="16" fill="url(#gWood)" stroke="#090d16" stroke-width="5"/><path d="M24 88q40 18 80 0l-8 20q-32 12-64 0z" fill="url(#gTent)" stroke="#090d16" stroke-width="4.5"/><ellipse cx="48" cy="70" rx="18" ry="14" transform="rotate(-18 48 70)" fill="url(#gOrange)" stroke="#090d16" stroke-width="4.5"/><path d="M40 66q8-6 16 2" fill="none" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/><rect x="58" y="34" width="14" height="52" rx="6" transform="rotate(22 65 60)" fill="url(#gWood)" stroke="#090d16" stroke-width="4.5"/><circle cx="84" cy="68" r="14" fill="url(#gRed)" stroke="#090d16" stroke-width="4.5"/><polygon points="84,50 88,58 96,56 90,64 94,72 84,68 74,72 78,64 72,56 80,58" fill="url(#gGold)" stroke="#090d16" stroke-width="2.5"/><path d="M36 44c8-14 22-14 26 0-10 6-18 6-26 0z" fill="url(#gGreen)" stroke="#090d16" stroke-width="4"/>`,
    hindu_temple: `<polygon points="64,12 76,36 52,36" fill="url(#gGold)" stroke="#090d16" stroke-width="4.5" stroke-linejoin="round"/><rect x="44" y="36" width="40" height="18" rx="3" fill="url(#gStone)" stroke="#090d16" stroke-width="4.5"/><polygon points="34,54 94,54 102,76 26,76" fill="url(#gStone)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><rect x="22" y="76" width="84" height="24" rx="3" fill="url(#gWood)" stroke="#090d16" stroke-width="5"/><rect x="54" y="78" width="20" height="22" rx="8" fill="#090d16"/><rect x="14" y="98" width="100" height="12" rx="3" fill="url(#gStone)" stroke="#090d16" stroke-width="4.5"/>`,
    scroll_law: `<path d="M30 22h68a10 10 0 0 1 10 10v64a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10z" fill="#fef3c7" stroke="#090d16" stroke-width="5.5"/><rect x="16" y="16" width="96" height="14" rx="7" fill="url(#gGold)" stroke="#090d16" stroke-width="4.5"/><rect x="16" y="98" width="96" height="14" rx="7" fill="url(#gGold)" stroke="#090d16" stroke-width="4.5"/><line x1="38" y1="46" x2="90" y2="46" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><line x1="38" y1="62" x2="86" y2="62" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><line x1="38" y1="78" x2="70" y2="78" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><circle cx="86" cy="80" r="11" fill="url(#gGreen)" stroke="#090d16" stroke-width="3.5"/>`,
    cannon_artillery: `<g transform="rotate(-18 64 58)"><path d="M22 46l76-10a10 10 0 0 1 0 24L22 58z" fill="url(#gDark)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><circle cx="18" cy="52" r="8" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><line x1="34" y1="44" x2="88" y2="38" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/></g><polygon points="34,68 78,68 92,98 26,98" fill="url(#gWood)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><circle cx="52" cy="96" r="18" fill="url(#gGold)" stroke="#090d16" stroke-width="5.5"/><circle cx="52" cy="96" r="6" fill="#090d16"/><circle cx="106" cy="34" r="8" fill="url(#gOrange)" stroke="#090d16" stroke-width="3.5"/>`,
    fortress_castle: `<polygon points="20,44 20,24 34,24 34,34 46,34 46,24 60,24 60,34 68,34 68,24 82,24 82,34 94,34 94,24 108,24 108,44 100,52 104,106 24,106 28,52" fill="url(#gStone)" stroke="#090d16" stroke-width="5.5" stroke-linejoin="round"/><path d="M50 106V76a14 14 0 0 1 28 0v30z" fill="url(#gWood)" stroke="#090d16" stroke-width="4.5"/><rect x="36" y="56" width="10" height="14" rx="2" fill="#090d16"/><rect x="82" y="56" width="10" height="14" rx="2" fill="#090d16"/>`,
    cavalry_mongol: `<path d="M22 92C22 48 56 26 98 18c-8 26-28 52-64 82z" fill="url(#gWhite)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><path d="M106 92C106 48 72 26 30 18c8 26 28 52 64 82z" fill="url(#gSteel)" stroke="#090d16" stroke-width="5" stroke-linejoin="round"/><circle cx="64" cy="66" r="26" fill="url(#gRed)" stroke="#090d16" stroke-width="5.5"/><circle cx="64" cy="66" r="16" fill="none" stroke="url(#gGold)" stroke-width="3.5"/><circle cx="64" cy="66" r="6" fill="url(#gGold)"/>`,
    compass_nav: `<circle cx="64" cy="64" r="48" fill="url(#gGold)" stroke="#090d16" stroke-width="6"/><circle cx="64" cy="64" r="38" fill="url(#gDark)" stroke="#090d16" stroke-width="3.5"/><polygon points="64,26 74,58 64,64 54,58" fill="url(#gRed)" stroke="#090d16" stroke-width="2.5"/><polygon points="64,102 74,70 64,64 54,70" fill="url(#gWhite)" stroke="#090d16" stroke-width="2.5"/><polygon points="26,64 58,54 64,64 58,74" fill="url(#gGold)"/><polygon points="102,64 70,54 64,64 70,74" fill="url(#gGold)"/><circle cx="64" cy="64" r="5" fill="#fef08a"/>`,
    treasure_chest: `<rect x="20" y="54" width="88" height="50" rx="6" fill="url(#gWood)" stroke="#090d16" stroke-width="5.5"/><path d="M20 54c0-24 88-24 88 0z" fill="url(#gOrange)" stroke="#090d16" stroke-width="5.5"/><rect x="18" y="50" width="92" height="10" rx="3" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><rect x="34" y="38" width="10" height="66" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5"/><rect x="84" y="38" width="10" height="66" fill="url(#gGold)" stroke="#090d16" stroke-width="3.5"/><rect x="55" y="52" width="18" height="20" rx="4" fill="url(#gGold)" stroke="#090d16" stroke-width="4"/><circle cx="64" cy="62" r="3.5" fill="#090d16"/>`,
  };
  const UNIT_SVG = {
    aircraft_carrier: `<polygon points="56,10 82,10 98,40 94,104 82,118 44,118 32,96 28,44" fill="#334155" stroke="#090d16" stroke-width="5"/><line x1="66" y1="14" x2="66" y2="114" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 5"/><line x1="40" y1="44" x2="60" y2="112" stroke="#f8fafc" stroke-width="2.5"/><rect x="78" y="42" width="14" height="32" rx="2" fill="#94a3b8" stroke="#090d16" stroke-width="3"/><polygon points="48,26 54,36 42,36" fill="#e2e8f0"/><polygon points="46,56 52,66 40,66" fill="#e2e8f0"/>`,
    nuclear_sub: `<ellipse cx="64" cy="64" rx="18" ry="52" fill="#0f172a" stroke="#020617" stroke-width="5"/><ellipse cx="64" cy="58" rx="13" ry="40" fill="#1e293b"/><rect x="58" y="40" width="12" height="26" rx="5" fill="#334155" stroke="#020617" stroke-width="3"/><line x1="42" y1="54" x2="86" y2="54" stroke="#334155" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="24" r="3.5" fill="#38bdf8"/>`,
    fighter_jet: `<polygon points="64,8 73,42 116,74 116,84 74,70 72,98 92,112 92,118 64,108 36,118 36,112 56,98 54,70 12,84 12,74 55,42" fill="#94a3b8" stroke="#090d16" stroke-width="5"/><ellipse cx="64" cy="36" rx="4.5" ry="11" fill="#0284c7" stroke="#090d16" stroke-width="2.5"/>`,
    ballistic_missile: `<polygon points="64,8 76,34 76,94 90,110 76,104 64,112 52,104 38,110 52,94 52,34" fill="#f8fafc" stroke="#090d16" stroke-width="5"/><polygon points="64,8 76,34 52,34" fill="#dc2626" stroke="#090d16" stroke-width="4"/><rect x="52" y="54" width="24" height="10" fill="#dc2626"/><rect x="52" y="82" width="24" height="8" fill="#1e293b"/>`,
    cargo_ship: `<polygon points="64,10 82,30 82,112 72,118 56,118 46,112 46,30" fill="#334155" stroke="#090d16" stroke-width="5"/><rect x="51" y="34" width="12" height="18" fill="#ef4444"/><rect x="65" y="34" width="12" height="18" fill="#0ea5e9"/><rect x="51" y="54" width="12" height="18" fill="#f59e0b"/><rect x="65" y="54" width="12" height="18" fill="#22c55e"/><rect x="50" y="94" width="28" height="14" rx="2" fill="#f8fafc" stroke="#090d16" stroke-width="3"/>`,
    tank_modern: `<rect x="38" y="34" width="52" height="72" rx="8" fill="#3f6212" stroke="#090d16" stroke-width="5"/><rect x="48" y="50" width="32" height="34" rx="8" fill="#65a30d" stroke="#090d16" stroke-width="4"/><line x1="64" y1="52" x2="64" y2="10" stroke="#090d16" stroke-width="10" stroke-linecap="round"/><line x1="64" y1="52" x2="64" y2="12" stroke="#a3e635" stroke-width="4" stroke-linecap="round"/>`,
    warship_modern: `<polygon points="64,10 80,38 78,114 50,114 48,38" fill="#64748b" stroke="#090d16" stroke-width="5"/><rect x="54" y="44" width="20" height="38" rx="3" fill="#94a3b8" stroke="#090d16" stroke-width="3"/>`,
    sailing_ship: `<polygon points="64,12 80,44 76,108 64,116 52,108 48,44" fill="#78350f" stroke="#090d16" stroke-width="5"/><path d="M32 52q32-14 64 0-32 10-64 0z" fill="#fef3c7" stroke="#090d16" stroke-width="4"/><path d="M38 78q26-10 52 0-26 8-52 0z" fill="#fde68a" stroke="#090d16" stroke-width="4"/>`,
    // 6 Unit Animasi Top-Down Baru
    stealth_bomber: `<polygon points="64,18 118,74 98,82 82,70 64,86 46,70 30,82 10,74" fill="#1e293b" stroke="#020617" stroke-width="4.5" stroke-linejoin="round"/><polygon points="64,26 98,66 64,74 30,66" fill="#334155"/><ellipse cx="64" cy="46" rx="6" ry="9" fill="#38bdf8" opacity=".85"/>`,
    attack_drone: `<polygon points="64,14 70,48 114,68 114,76 70,66 68,100 84,112 64,106 44,112 60,100 58,66 14,76 14,68 58,48" fill="#cbd5e1" stroke="#090d16" stroke-width="4"/><circle cx="64" cy="36" r="4" fill="#ef4444"/><line x1="22" y1="70" x2="106" y2="70" stroke="#f97316" stroke-width="2.5"/>`,
    cruise_missile: `<polygon points="64,10 72,30 72,62 100,72 100,78 72,74 72,96 82,108 64,104 46,108 56,96 56,74 28,78 28,72 56,62 56,30" fill="#e2e8f0" stroke="#090d16" stroke-width="4"/><polygon points="64,10 72,30 56,30" fill="#f97316"/>`,
    oil_tanker: `<polygon points="64,8 84,26 84,114 74,120 54,120 44,114 44,26" fill="#7f1d1d" stroke="#090d16" stroke-width="5"/><rect x="49" y="30" width="30" height="62" rx="4" fill="#991b1b"/><line x1="58" y1="32" x2="58" y2="90" stroke="#cbd5e1" stroke-width="3"/><line x1="70" y1="32" x2="70" y2="90" stroke="#cbd5e1" stroke-width="3"/><rect x="50" y="96" width="28" height="14" rx="2" fill="#f8fafc" stroke="#090d16" stroke-width="3"/>`,
    freight_train: `<rect x="52" y="10" width="24" height="26" rx="5" fill="#f59e0b" stroke="#090d16" stroke-width="4"/><rect x="54" y="40" width="20" height="24" rx="3" fill="#0ea5e9" stroke="#090d16" stroke-width="3.5"/><rect x="54" y="68" width="20" height="24" rx="3" fill="#ef4444" stroke="#090d16" stroke-width="3.5"/><rect x="54" y="96" width="20" height="22" rx="3" fill="#22c55e" stroke="#090d16" stroke-width="3.5"/>`,
    helicopter: `<ellipse cx="64" cy="54" rx="14" ry="26" fill="#3f6212" stroke="#090d16" stroke-width="4.5"/><rect x="61" y="76" width="6" height="36" fill="#3f6212" stroke="#090d16" stroke-width="3"/><line x1="50" y1="108" x2="78" y2="108" stroke="#65a30d" stroke-width="5" stroke-linecap="round"/><line x1="20" y1="54" x2="108" y2="54" stroke="#e2e8f0" stroke-width="4" opacity=".85" stroke-linecap="round"/><line x1="64" y1="10" x2="64" y2="98" stroke="#e2e8f0" stroke-width="4" opacity=".85" stroke-linecap="round"/><circle cx="64" cy="54" r="5" fill="#facc15"/>`,
    // 6 Unit Tambahan dari Pustaka Geopolitik (Total 20 Unit Top-Down)
    hypersonic_missile: `<polygon points="64,6 78,44 92,106 64,94 36,106 50,44" fill="#38bdf8" stroke="#090d16" stroke-width="4.5"/><polygon points="64,6 73,42 64,86 55,42" fill="#f8fafc"/><polygon points="64,6 71,28 57,28" fill="#f97316"/>`,
    awacs_plane: `<polygon points="64,12 72,44 118,64 118,74 72,64 70,96 92,110 92,116 64,108 36,116 36,110 58,96 56,64 10,74 10,64 56,44" fill="#cbd5e1" stroke="#090d16" stroke-width="4.5"/><circle cx="64" cy="68" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="3.5"/><line x1="48" y1="68" x2="80" y2="68" stroke="#f8fafc" stroke-width="3"/>`,
    transport_plane: `<polygon points="64,10 74,38 120,56 120,68 74,62 72,96 96,110 96,116 64,108 32,116 32,110 56,96 54,62 8,68 8,56 54,38" fill="#64748b" stroke="#090d16" stroke-width="4.5"/><rect x="30" y="48" width="6" height="16" rx="2" fill="#0f172a"/><rect x="44" y="44" width="6" height="16" rx="2" fill="#0f172a"/><rect x="78" y="44" width="6" height="16" rx="2" fill="#0f172a"/><rect x="92" y="48" width="6" height="16" rx="2" fill="#0f172a"/>`,
    amphibious_ship: `<polygon points="50,12 78,12 86,28 86,114 42,114 42,28" fill="#475569" stroke="#090d16" stroke-width="5"/><line x1="60" y1="18" x2="60" y2="108" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="54" cy="36" r="6" fill="none" stroke="#f8fafc" stroke-width="2"/><circle cx="54" cy="64" r="6" fill="none" stroke="#f8fafc" stroke-width="2"/><circle cx="54" cy="92" r="6" fill="none" stroke="#f8fafc" stroke-width="2"/><rect x="70" y="40" width="12" height="32" rx="2" fill="#94a3b8" stroke="#090d16" stroke-width="3"/>`,
    drone_swarm: `<polygon points="64,16 74,36 64,32 54,36" fill="#f97316" stroke="#090d16" stroke-width="3"/><polygon points="36,44 46,64 36,60 26,64" fill="#fb923c" stroke="#090d16" stroke-width="3"/><polygon points="92,44 102,64 92,60 82,64" fill="#fb923c" stroke="#090d16" stroke-width="3"/><polygon points="22,78 32,98 22,94 12,98" fill="#facc15" stroke="#090d16" stroke-width="3"/><polygon points="106,78 116,98 106,94 96,98" fill="#facc15" stroke="#090d16" stroke-width="3"/>`,
    military_convoy: `<rect x="52" y="10" width="24" height="30" rx="5" fill="#4d7c0f" stroke="#090d16" stroke-width="4"/><rect x="56" y="16" width="16" height="10" rx="2" fill="#84cc16"/><rect x="52" y="48" width="24" height="30" rx="5" fill="#3f6212" stroke="#090d16" stroke-width="4"/><rect x="56" y="54" width="16" height="10" rx="2" fill="#84cc16"/><rect x="52" y="86" width="24" height="30" rx="5" fill="#4d7c0f" stroke="#090d16" stroke-width="4"/><rect x="56" y="92" width="16" height="10" rx="2" fill="#84cc16"/>`,
  };
  const PICTOGRAM_LIST = [
    ['oil_barrel','Minyak'],['gas_cylinder','Gas Alam'],['coal_cart','Batu Bara'],['timber_logs','Kayu / Hutan'],
    ['mineral_crystal','Mineral / Rare Earth'],['gold_bars','Emas'],['money_usd','Ekonomi / Dolar'],['cargo_ship','Dagang Laut'],
    ['factory','Pabrik'],['microchip','Semikonduktor'],['wheat','Pangan'],['power_bolt','Energi Listrik'],
    ['missile_battery','Baterai Rudal'],['nuclear_warhead','Nuklir'],['fighter_jet','Jet Tempur'],['aircraft_carrier','Kapal Induk'],
    ['nuclear_sub','Kapal Selam Nuklir'],['warship_modern','Kapal Perang'],['tank_modern','Tank'],['radar_dish','Radar'],
    ['soldier_helmet','Pasukan'],['drone_uav','Drone UAV'],['base_star','Pangkalan'],['human_silhouette','Manusia / Populasi'],
    ['capitol_building','Pemerintah'],['treaty_doc','Perjanjian'],['protest_fist','Demonstrasi'],['cyber_gears','Sistem Otomatis'],
    ['infinity_3d','Tak Terbatas ∞'],['warning_alert','Krisis'],['anchor_port','Pelabuhan'],['volcano','Gunung Berapi'],['skull_casualty','Risiko'],
    ['satellite','Satelit / Antariksa'],['air_defense','Pertahanan Udara'],['naval_base','Pangkalan Laut'],
    ['air_base','Pangkalan Udara'],['oil_rig','Anjungan Minyak'],['nuclear_plant','Fasilitas Nuklir'],
    ['submarine_cable','Kabel Bawah Laut'],['bank_vault','Bank / Devisa'],['sanction_lock','Sanksi / Blokade'],
    ['trade_route','Kontainer / Dagang'],['refugee_camp','Pengungsi / Krisis'],['water_dam','Bendungan / Air'],
    ['un_emblem','PBB'],['nato_emblem','NATO'],['eu_emblem','Uni Eropa'],['asean_emblem','ASEAN'],
    ['brics_emblem','BRICS'],['opec_emblem','OPEC'],['handshake','Aliansi / Damai'],['broken_handshake','Hubungan Retak'],
    ['chess_piece','Strategi / Catur'],['domino_effect','Efek Domino'],['shield_defense','Perisai Keamanan'],['crossed_swords','Konflik / Perang'],
    ['peace_dove','Perdamaian'],['spy_eye','Intelijen'],['secret_file','Berkas Rahasia'],['hacker_cyber','Serangan Siber'],
    ['ai_brain','AI / Teknologi'],['gps_jamming','Gangguan GPS'],['tower_5g','Menara 5G'],['yuan_coin','Yuan'],
    ['euro_coin','Euro'],['ruble_coin','Rubel'],['lithium_battery','Litium / Baterai'],['nickel_ore','Nikel / Tambang'],
    ['palm_oil','Sawit / Agrikultur'],['inflation_chart','Inflasi / Utang'],['aid_package','Bantuan Kemanusiaan'],
    ['hospital_cross','Medis / RS'],['ballot_box','Pemilu / Politik'],['crown_power','Kekuasaan / Monarki'],
    ['islam_crescent','Islam / Bulan Bintang'],['mosque_dome','Masjid / Kesultanan'],['spice_clove','Rempah / Pala & Cengkih'],
    ['hindu_temple','Candi / Kerajaan Kuno'],['scroll_law','Hukum / Piagam Sejarah'],['cannon_artillery','Meriam / Armada Kolonial'],
    ['fortress_castle','Benteng Pesisir'],['cavalry_mongol','Invasi / Pasukan Kuno'],['compass_nav','Navigasi Maritim'],['treasure_chest','Kas / Monopoli Dagang']
  ];
  const iconBmpCache = new Map(), iconPending = new Set();
  function rasterSvg(key, inner) {
    if (iconBmpCache.has(key)) return iconBmpCache.get(key);
    if (iconPending.has(key)) return null;
    iconPending.add(key);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      c.getContext('2d').drawImage(img, 0, 0, 256, 256);
      iconBmpCache.set(key, c);
      iconPending.delete(key);
    };
    img.onerror = () => iconPending.delete(key);
    const SVG_DEFS = `<defs><linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient><linearGradient id="gOrange" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fdba74"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#c2410c"/></linearGradient><linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f87171"/><stop offset="50%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/></linearGradient><linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient><linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient><linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ade80"/><stop offset="50%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/></linearGradient><linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="gWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient><linearGradient id="gDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="45%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/></linearGradient><linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="55%" stop-color="#92400e"/><stop offset="100%" stop-color="#451a03"/></linearGradient><linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#78716c"/><stop offset="55%" stop-color="#57534e"/><stop offset="100%" stop-color="#292524"/></linearGradient><linearGradient id="gPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="55%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#2e1065"/></linearGradient><linearGradient id="gTent" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs>`;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="256" height="256">${SVG_DEFS}${inner}</svg>`);
    return null;
  }
  const getPicBmp = (k) => rasterSvg('p:' + k, PICTOGRAM_SVG[k] || PICTOGRAM_SVG.money_usd);
  const getUnitBmp = (k) => rasterSvg('u:' + k, UNIT_SVG[k] || UNIT_SVG.warship_modern);
  Object.keys(PICTOGRAM_SVG).forEach(getPicBmp);
  Object.keys(UNIT_SVG).forEach(getUnitBmp);

  // =========================================================================
  // 2. GEOMATH, GEODESIC RANGE CIRCLES & ORBITAL CAMERA CHOREOGRAPHY
  // =========================================================================
  const DEG2RAD = Math.PI / 180, RAD2DEG = 180 / Math.PI;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = (t) => { const c = clamp01(t); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
  const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
  const springPop = (t) => { const c = clamp01(t); return (c === 0 || c === 1) ? c : 1 + Math.pow(2, -10 * c) * Math.sin(((c * 10 - 0.75) * 2 * Math.PI) / 3); };
  const slamScale = (t) => { const c = clamp01(t); return c < 0.45 ? 2.4 - 1.45 * easeOutCubic(c / 0.45) : 0.95 + 0.05 * springPop((c - 0.45) / 0.55); };
  const detHash = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

  function lerpLon(a, b, t) {
    let d = ((b - a + 540) % 360) - 180;
    if (d < -180) d += 360;
    return a + d * t;
  }
  function sphAngDeg(la1, lo1, la2, lo2) {
    const p1 = la1 * DEG2RAD, p2 = la2 * DEG2RAD, dl = (lo2 - lo1) * DEG2RAD;
    return Math.acos(Math.max(-1, Math.min(1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)))) * RAD2DEG;
  }
  const isVisOnGlobe = (la, lo, cLa, cLo, z) => sphAngDeg(la, lo, cLa, cLo) < (z < 2.2 ? 80 : z < 3.5 ? 74 : 68);
  function geodesicCircle(cLat, cLon, rKm, steps = 96) {
    const ang = rKm / 6371, la1 = cLat * DEG2RAD, lo1 = cLon * DEG2RAD, pts = [];
    for (let i = 0; i <= steps; i++) {
      const b = (i / steps) * Math.PI * 2;
      const la2 = Math.asin(Math.sin(la1) * Math.cos(ang) + Math.cos(la1) * Math.sin(ang) * Math.cos(b));
      const lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(ang) * Math.cos(la1), Math.cos(ang) - Math.sin(la1) * Math.sin(la2));
      let ld = lo2 * RAD2DEG;
      if (ld > 180) ld -= 360;
      if (ld < -180) ld += 360;
      pts.push([la2 * RAD2DEG, ld]);
    }
    return pts;
  }
  function latLonToVec3(lat, lon) {
    const la = lat * DEG2RAD, lo = lon * DEG2RAD, cl = Math.cos(la);
    return [cl * Math.sin(lo), Math.sin(la), cl * Math.cos(lo)];
  }
  function vec3ToLatLon(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    const x = v[0] / len, y = Math.max(-0.999999, Math.min(0.999999, v[1] / len)), z = v[2] / len;
    return { lat: Math.asin(y) * RAD2DEG, lon: Math.atan2(x, z) * RAD2DEG };
  }
  function sampleGeoPath(pts, t) {
    if (!pts?.length) return { lat: 0, lon: 0 };
    if (pts.length === 1) return { lat: pts[0][0], lon: pts[0][1] };
    const c = clamp01(t);
    const vecs = pts.map((p) => latLonToVec3(p[0], p[1]));
    if (vecs.length === 2) {
      const a = vecs[0], b = vecs[1];
      const dot = Math.max(-0.9999, Math.min(0.9999, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      const om = Math.acos(dot);
      if (om < 0.0005) return { lat: lerp(pts[0][0], pts[1][0], c), lon: lerpLon(pts[0][1], pts[1][1], c) };
      const so = Math.sin(om), wa = Math.sin((1 - c) * om) / so, wb = Math.sin(c * om) / so;
      return vec3ToLatLon([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]);
    }
    const lens = [0];
    let tot = 0;
    for (let i = 1; i < pts.length; i++) {
      tot += Math.max(0.001, sphAngDeg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
      lens.push(tot);
    }
    const tgt = c * tot;
    let seg = 0;
    while (seg < lens.length - 2 && lens[seg + 1] < tgt) seg++;
    const u = clamp01((tgt - lens[seg]) / Math.max(0.0001, lens[seg + 1] - lens[seg]));
    // 3D Spherical Catmull-Rom spline: C1 smooth curve that passes through every waypoint & handles +-180 date line
    const p1 = vecs[seg], p2 = vecs[seg + 1];
    const p0 = seg > 0 ? vecs[seg - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1], 2 * p1[2] - p2[2]];
    const p3 = seg + 2 < vecs.length ? vecs[seg + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1], 2 * p2[2] - p1[2]];
    const u2 = u * u, u3 = u2 * u;
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      out[k] = 0.5 * (
        (2 * p1[k]) +
        (-p0[k] + p2[k]) * u +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3
      );
    }
    return vec3ToLatLon(out);
  }
  function getSceneWordTimings(sc) {
    if(sc.wordTimings?.length){
      const existing=sc.wordTimings, plain=(sc.narration||'').trim().split(/\s+/).filter(Boolean);
      if(existing.length===plain.length&&existing.every((a,i)=>a.word===plain[i]&&Number.isFinite(a.start)&&Number.isFinite(a.end)&&a.start>=0&&a.end>=a.start&&a.end<=sc.duration+.015&&(!i||a.start>=existing[i-1].start)))return existing;
      const key=a=>String(a||'').toLowerCase().replace(/[^\p{N}\p{L}]/gu,'');
      const anchors=[];let cursor=0,last=-1;const duration=+sc.duration||4;
      for(const a of existing){
        if(!key(a.word)||!Number.isFinite(+a.start)||a.start<0||a.start>=duration-.045||a.start<=last)continue;
        const i=plain.findIndex((w,j)=>j>=cursor&&key(a.word)===key(w));
        if(i<0||i>cursor+5||(+a.start<.045*i)||duration-a.start<.035*(plain.length-i))continue;
        if(anchors.length&&a.start-last<.04*(i-anchors.at(-1).i))continue;
        anchors.push({i,s:+a.start});cursor=i+1;last=+a.start;
      }
      if(plain.length&&anchors.length>=plain.length*.5){
        if(anchors[0].i!==0)anchors.unshift({i:0,s:0});
        anchors.push({i:plain.length,s:duration});
        const complete=[];
        for(let j=0;j<anchors.length-1;j++){
          const start=anchors[j],end=anchors[j+1];
          const factors=plain.slice(start.i,end.i).map(w=>Math.max(1,estimateSpokenWeight(w)));
          const sum=factors.reduce((a,b)=>a+b,0);let s=start.s;
          for(let i=start.i;i<end.i;i++){
            const e=s+(end.s-start.s)*factors[i-start.i]/sum;
            complete.push({word:plain[i],start:s,end:e});s=e;
          }
        }
        sc.timingEstimated=existing.length!==plain.length;return sc.wordTimings=complete;
      }
      sc.audioAnalyzed=false;sc.timingEstimated=true;sc.wordTimings=null;
    }
    const words = (sc.narration || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const usable = Math.max(1, sc.duration || 4) * 0.92;
    const wts = words.map((w) => typeof estimateSpokenWeight === 'function'
      ? estimateSpokenWeight(w)
      : (Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length * 0.65) + (/[.,;:!?]$/.test(w) ? 2.6 : 0)));
    const sum = wts.reduce((a, b) => a + b, 0) || 1;
    let cur = 0.08;
    const out = words.map((word, i) => {
      const sl = (wts[i] / sum) * usable;
      const o = { word, start: cur, end: cur + sl };
      cur += sl;
      return o;
    });
    sc.wordTimings = out;
    return out;
  }
  function resolveAssetDelay(sc, a) {
    const dur = Math.max(1.5, Number(sc?.duration) || 4);
    const maxStart = Math.max(0.15, dur - 0.85);
    if (a.triggerWord) {
      const n = String(a.triggerWord).toLowerCase().replace(/[^a-z0-9]/g, '');
      if (n.length >= 2) {
        const timings = getSceneWordTimings(sc);
        const f = timings.find((w) => {
          const cw = w.word.toLowerCase().replace(/[^a-z0-9]/g, '');
          return cw === n || (cw.length >= 3 && (cw.startsWith(n) || (n.length >= 4 && cw.includes(n))));
        });
        if (f) return Math.min(maxStart, Math.max(0, f.start - 0.05 + (Number(a.staggerOffset) || 0)));
      }
    }
    if (typeof a.delay === 'number' && Number.isFinite(a.delay)) {
      return Math.min(isDoc()?Math.max(0,dur-.05):maxStart, Math.max(0, a.delay));
    }
    return Math.min(maxStart, Math.max(a.minDelay || 0, a.autoDelay ?? 0.18));
  }
  const MISSILE_UNITS = new Set(['ballistic_missile', 'cruise_missile', 'hypersonic_missile']);
  const SEA_UNITS = new Set(['aircraft_carrier', 'warship_modern', 'amphibious_ship', 'cargo_ship', 'sailing_ship', 'nuclear_sub', 'oil_tanker']);
  const SLOW_UNITS = new Set([...SEA_UNITS, 'freight_train', 'tank_modern', 'military_convoy']);
  function getEffectiveMoveDuration(sc, a, dOpt) {
    const d = dOpt != null ? dOpt : resolveAssetDelay(sc, a);
    const isSlowUnit = a.type === 'unit_move' && SLOW_UNITS.has(a.unit);
    const isMissile = a.type === 'unit_move' && MISSILE_UNITS.has(a.unit);
    const avail = Math.max(1.4, (sc.duration || 5) - d - (isMissile ? 0.65 : 0.32));
    let arriveDur = 0;
    if (a.arriveWord) {
      const n = String(a.arriveWord).toLowerCase().replace(/[^a-z0-9]/g, '');
      const f = getSceneWordTimings(sc).find((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, '') === n);
      if (f && f.start > d + 0.8) arriveDur = f.start - d + 0.35;
    }
    const userOrAuto = arriveDur || (a.duration ? Number(a.duration) : (a.autoDuration ? Number(a.autoDuration) : 0));
    const rawDur = userOrAuto > 0
      ? Math.min(avail, userOrAuto)
      : (isSlowUnit ? Math.max(2.6, avail * 0.88) : isMissile ? Math.max(1.5, Math.min(3.0, avail * 0.62)) : Math.max(1.8, avail * 0.74));
    return arriveDur ? Math.max(0.85, Math.min(avail, arriveDur)) : (isSlowUnit ? Math.max(rawDur, Math.min(avail, 3.8)) : Math.max(0.85, rawDur));
  }
  function resolvePathProgress(sc, a, pts, localT) {
    const d = resolveAssetDelay(sc, a), el = localT - d;
    if (el <= 0) return 0;
    const effDur = getEffectiveMoveDuration(sc, a, d);
    const t = clamp01(el / effDur);
    if (a.type === 'unit_move' && MISSILE_UNITS.has(a.unit)) {
      // Ballistic launch acceleration with high terminal impact velocity (never stalls before explosion)
      return clamp01(0.32 * t + 0.68 * Math.pow(t, 1.38));
    }
    if (a.type === 'unit_move' && SLOW_UNITS.has(a.unit)) {
      const sine = 0.5 - 0.5 * Math.cos(t * Math.PI);
      return t * 0.55 + sine * 0.45;
    }
    return easeInOutCubic(t);
  }
  function findFollowAsset(sc) {
    const c = (sc?.assets || []).filter((a) => a.path?.length >= 2 && (a.followPath || ['unit_move', 'glowing_pipeline', 'tapered_arrow'].includes(a.type)));
    return c.find((a) => a.followPath) || c.find((a) => a.type === 'unit_move') || c[0] || null;
  }
  function routeCam(sc, localT) {
    const f = sc && sc.cameraMotion !== 'closing_fade' && findFollowAsset(sc);
    if (!f) return null;
    const p = resolvePathProgress(sc, f, f.path, localT);
    // rata-rata beberapa titik sekitar ujung rute agar belokan halus
    const v = [-0.04, 0, 0.03, 0.06].map((d) => { const q = sampleGeoPath(f.path, clamp01(p + d)); return latLonToVec3(q.lat, q.lon); })
      .reduce((s, x) => s.map((n, i) => n + x[i]), [0, 0, 0]);
    let len = 0;
    for (let i = 1; i < f.path.length; i++) len += sphAngDeg(f.path[i - 1][0], f.path[i - 1][1], f.path[i][0], f.path[i][1]);
    const zoom = Math.max(getMinBroadcastZoom() + 0.2, Math.min(6.10, 6.10 - 0.22 * Math.log2(Math.max(len, 8) / 8)));
    return { ...vec3ToLatLon(v), zoom, pitch: 26, bearing: 0 };
  }
  function getMinBroadcastZoom() {
    return state?.project?.aspect === '16:9' ? 2.65 : 3.05;
  }
  function getSceneStartPose(scenes, idx) {
    const sc = scenes[idx];
    const minZ = getMinBroadcastZoom();
    if (!sc) return { lat: 20, lon: 100, zoom: 3.2, pitch: 18, bearing: 0 };
    const b = sc.camera, p = Math.min(32, Math.max(8, b.pitch ?? 22));
    if (idx > 0) return getSceneEndPose(scenes, idx - 1);
    if (sc.cameraMotion === 'orbital_dive') {
      return { lat: b.lat * 0.85, lon: b.lon - 14, zoom: Math.max(minZ, b.zoom - 0.95), pitch: 8, bearing: 0 };
    }
    if (sc.cameraMotion === 'zoom_out_reveal' || sc.cameraMotion === 'theater_pullback') {
      return { lat: b.lat, lon: b.lon, zoom: Math.min(6.4, b.zoom + 0.55), pitch: Math.min(32, p + 4), bearing: 0 };
    }
    return { lat: b.lat, lon: b.lon, zoom: Math.max(minZ, b.zoom - 0.35), pitch: Math.max(10, p - 4), bearing: 0 };
  }
  function getSceneEndPose(scenes, idx) {
    const sc = scenes[idx];
    const minZ = getMinBroadcastZoom();
    if (!sc) return { lat: 20, lon: 100, zoom: 3.2, pitch: 18, bearing: 0 };
    const b = sc.camera, p = Math.min(32, Math.max(8, b.pitch ?? 22));
    const rc = routeCam(sc, Math.max(1, sc.duration || 4));
    if (rc) return rc;
    // Always keep bearing = 0 (strict North-Up) and enforce minZ so globe NEVER shrinks into a tiny marble in 9:16!
    let pose;
    if (sc.cameraMotion === 'orbital_dive') pose = { lat: b.lat, lon: b.lon, zoom: Math.min(6.4, Math.max(minZ + 0.4, b.zoom + 0.45)), pitch: Math.min(30, p + 5), bearing: 0 };
    else if (sc.cameraMotion === 'zoom_in_dramatic') pose = { lat: b.lat, lon: b.lon, zoom: Math.min(6.6, Math.max(minZ + 0.8, b.zoom + 0.90)), pitch: Math.min(34, p + 7), bearing: 0 };
    else if (sc.cameraMotion === 'zoom_out_reveal') pose = { lat: b.lat, lon: b.lon, zoom: Math.max(minZ + 0.15, b.zoom - 0.42), pitch: Math.max(10, p - 6), bearing: 0 };
    else if (sc.cameraMotion === 'theater_pullback') pose = { lat: b.lat, lon: b.lon, zoom: Math.max(minZ + 0.20, b.zoom - 0.32), pitch: Math.max(10, p - 5), bearing: 0 };
    else if (sc.cameraMotion === 'closing_fade') pose = { lat: b.lat, lon: b.lon, zoom: Math.max(minZ, b.zoom - 0.50), pitch: Math.max(8, p - 8), bearing: 0 };
    else pose = { lat: b.lat + 0.20, lon: b.lon + 0.35, zoom: Math.min(6.4, Math.max(minZ + 0.3, b.zoom + 0.25)), pitch: Math.min(32, p + 3), bearing: 0 };
    if (sc.cameraMotion === 'follow_route') {
      const follow = findFollowAsset(sc);
      if (follow) {
        const dur = Math.max(1, sc.duration || 4);
        const fp = resolvePathProgress(sc, follow, follow.path, dur);
        if (fp > 0.02) {
          const pt = sampleGeoPath(follow.path, fp), bl = clamp01(fp * 2.2) * 0.58;
          pose.lat = lerp(pose.lat, pt.lat, bl);
          pose.lon = lerpLon(pose.lon, pt.lon, bl);
        }
      }
    }
    const maxPitch = lerp(12, 34, clamp01((pose.zoom - 2.2) / 2.4));
    pose.pitch = Math.min(pose.pitch, maxPitch);
    pose.bearing = 0;
    return pose;
  }
  function computeCameraAtTime(scenes, idx, localT) {
    const sc = scenes[idx];
    const minZ = getMinBroadcastZoom();
    if (!sc) return { lat: 20, lon: 100, zoom: 3.0, pitch: 14, bearing: 0 };
    const dur = Math.max(1, sc.duration || 4);
    const startPose = getSceneStartPose(scenes, idx);
    const basePitch = Math.min(32, Math.max(8, sc.camera.pitch ?? 22));
    // For zoom_out_reveal / theater_pullback on scene > 0, arrive zoomed-in first so focal details are big & readable, then pull back
    const midZoomBoost = (idx > 0 && (sc.cameraMotion === 'zoom_out_reveal' || sc.cameraMotion === 'theater_pullback')) ? 0.35 : 0;
    const tgt = { lat: sc.camera.lat, lon: sc.camera.lon, zoom: Math.max(minZ + 0.2, sc.camera.zoom + midZoomBoost), pitch: basePitch, bearing: 0 };
    const b = sc.camera;
    const rawEnd = sc.cameraMotion === 'follow_route'
      ? { lat: b.lat + 0.20, lon: b.lon + 0.35, zoom: Math.min(6.4, Math.max(minZ + 0.3, b.zoom + 0.25)), pitch: Math.min(32, basePitch + 3), bearing: 0 }
      : getSceneEndPose(scenes, idx);
    const transDur = Math.min(1.30, dur * 0.30);
    const flyDist = sphAngDeg(startPose.lat, startPose.lon, tgt.lat, tgt.lon);
    const dip = flyDist > 14 ? Math.sin(clamp01(localT / transDur) * Math.PI) * Math.min(0.65, flyDist / 55) : 0;
    let lat, lon, zoom, pitch;
    if (localT < transDur) {
      const f = easeInOutCubic(clamp01(localT / transDur));
      lat = lerp(startPose.lat, tgt.lat, f); lon = lerpLon(startPose.lon, tgt.lon, f);
      zoom = Math.max(minZ, lerp(startPose.zoom, tgt.zoom, f) - dip);
      pitch = lerp(startPose.pitch, tgt.pitch, f);
    } else {
      const f = easeInOutCubic(clamp01((localT - transDur) / Math.max(0.2, dur - transDur)));
      lat = lerp(tgt.lat, rawEnd.lat, f); lon = lerpLon(tgt.lon, rawEnd.lon, f);
      zoom = Math.max(minZ, lerp(tgt.zoom, rawEnd.zoom, f)); pitch = lerp(tgt.pitch, rawEnd.pitch, f);
    }
    const rc = routeCam(sc, localT);
    if (rc) {
      const w = easeInOutCubic(clamp01(localT / transDur));
      lat = lerp(startPose.lat, rc.lat, w); lon = lerpLon(startPose.lon, rc.lon, w);
      zoom = Math.max(minZ, lerp(startPose.zoom, rc.zoom, w) - dip); pitch = lerp(startPose.pitch, rc.pitch, w);
    }
    const maxPitch = lerp(12, 34, clamp01((zoom - 2.2) / 2.4));
    pitch = Math.min(pitch, maxPitch);
    return { lat, lon, zoom, pitch, bearing: 0 };
  }

  // =========================================================================
  // 3. DUAL-ENGINE 3D SATELLITE GLOBE (STABLE FRAMEBUFFER + VECTOR FALLBACK)
  // =========================================================================
  const TILE_URLS = {
    mkm_satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    geopolitik_dark: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    topografi_relief: 'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}',
  };

  class WebGL3DGlobe {
    constructor(container, theme, initialCam) {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'w-full h-full block';
      container.innerHTML = '';
      container.appendChild(this.canvas);
      this.gl = this.canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: true });
      this.baseC = document.createElement('canvas'); this.baseC.width = 2048; this.baseC.height = 2048; this.baseCtx = this.baseC.getContext('2d');
      this.detC = document.createElement('canvas'); this.detC.width = 1024; this.detC.height = 1024; this.detCtx = this.detC.getContext('2d');
      this.detBounds = [0, 0, 0, 0];
      this.lastDetKey = '';
      this.cache = new Map();
      this.loadedBaseTiles = new Set();
      this.baseDirty = false;
      this.detDirty = false;
      this.theme = theme;
      this.cam = { ...(initialCam || { lat: 47.5, lon: 118, zoom: 2.35, pitch: 28, bearing: 0 }) };
      this.initGL();
      this.paintProceduralBase(theme);
      this.loadBase(theme);
    }
    paintProceduralBase(st) {
      const ctx = this.baseCtx;
      const g = ctx.createLinearGradient(0, 0, 0, 2048);
      if (st === 'geopolitik_dark') {
        g.addColorStop(0, '#070c16'); g.addColorStop(0.5, '#0b1526'); g.addColorStop(1, '#070c16');
      } else if (st === 'topografi_relief') {
        g.addColorStop(0, '#0c233a'); g.addColorStop(0.5, '#12466e'); g.addColorStop(1, '#0c233a');
      } else {
        g.addColorStop(0, '#08172b'); g.addColorStop(0.5, '#0b355c'); g.addColorStop(1, '#08172b');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 2048, 2048);

      // Subtle lat/lon graticule so the 3D sphere always has crisp spatial depth
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1.5;
      for (let lon = -150; lon <= 180; lon += 30) {
        const x = ((lon + 180) / 360) * 2048;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 2048); ctx.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const lr = lat * DEG2RAD;
        const y = (0.5 - Math.log(Math.tan(Math.PI * 0.25 + lr * 0.5)) / (2 * Math.PI)) * 2048;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke();
      }

      // Draw crisp vector continents if worldGeoJson is already loaded
      if (worldRingsByIso.size > 0) {
        ctx.fillStyle = st === 'geopolitik_dark' ? '#1e293b' : (st === 'topografi_relief' ? '#3d6b4a' : '#1f4d3a');
        ctx.strokeStyle = st === 'geopolitik_dark' ? 'rgba(148,163,184,0.35)' : 'rgba(226,232,240,0.28)';
        ctx.lineWidth = 1.2;
        for (const [, rings] of worldRingsByIso) {
          for (const ring of rings) {
            if (ring.length < 3) continue;
            ctx.beginPath();
            let prevX = null;
            for (let i = 0; i < ring.length; i++) {
              const lon = ring[i][0];
              const lat = Math.max(-85.0511, Math.min(85.0511, ring[i][1]));
              const x = ((lon + 180) / 360) * 2048;
              const lr = lat * DEG2RAD;
              const y = (0.5 - Math.log(Math.tan(Math.PI * 0.25 + lr * 0.5)) / (2 * Math.PI)) * 2048;
              if (i === 0 || (prevX !== null && Math.abs(x - prevX) > 1024)) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
              prevX = x;
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
      }
      this.upTex(this.baseTex, this.baseC);
    }
    onGeoLoaded() {
      if (this.loadedBaseTiles.size < 48) {
        this.paintProceduralBase(this.theme);
        // Re-overlay any tiles that already loaded
        for (const k of this.loadedBaseTiles) {
          const parts = k.split('/');
          const tx = Number(parts[2]), ty = Number(parts[3]);
          const im = this.cache.get(k);
          if (im && im.complete && im.naturalWidth) {
            this.baseCtx.drawImage(im, tx * 256, ty * 256, 256, 256);
          }
        }
        this.upTex(this.baseTex, this.baseC);
      }
    }
    initGL() {
      const gl = this.gl; if (!gl) return;
      this.anisoExt = gl.getExtension('EXT_texture_filter_anisotropic')
        || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')
        || gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
      this.maxAniso = this.anisoExt ? Math.min(8, gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 1;
      const vs = `attribute vec2 aP; void main(){ gl_Position=vec4(aP,0.,1.); }`;
      const fs = `precision highp float; uniform vec2 uR; uniform float uLat,uLon,uZoom,uTilt,uHead; uniform sampler2D uBase,uDet; uniform vec4 uDB; uniform float uHD;
      const float PI=3.14159265359;
      void main(){
        vec2 p=(gl_FragCoord.xy-.5*uR)/min(uR.x,uR.y)*2.;
        float alt=2.6*pow(.5,max(uZoom-1.,0.));
        float cT=cos(uTilt),sT=sin(uTilt),cH=cos(uHead),sH=sin(uHead);
        vec3 ro=vec3(0.,-alt*sT,1.+alt*cT), fwd=vec3(0.,sT,-cT), upV=vec3(0.,cT,sT);
        vec2 pr=vec2(p.x*cH-p.y*sH, p.x*sH+p.y*cH);
        vec3 rd=normalize(vec3(pr.x,0.,0.)+upV*pr.y+fwd*1.65);
        float b=dot(ro,rd), c=dot(ro,ro)-1., h=b*b-c;
        if(h<0.){
          float cl=length(ro-rd*max(0.,-b)); float halo=exp(-max(0.,cl-1.)*13.5);
          float outer=exp(-max(0.,cl-1.)*4.5)*.14;
          gl_FragColor=vec4(vec3(.008,.015,.035)+vec3(.20,.56,1.)*halo*.62+vec3(.08,.28,.65)*outer,1.); return;
        }
        vec3 n=normalize(ro+rd*(-b-sqrt(h)));
        float cLa=cos(uLat),sLa=sin(uLat),cLo=cos(uLon),sLo=sin(uLon);
        vec3 p1=vec3(n.x,n.y*cLa+n.z*sLa,-n.y*sLa+n.z*cLa);
        vec3 p2=vec3(p1.x*cLo+p1.z*sLo,p1.y,-p1.x*sLo+p1.z*cLo);
        float lat=asin(clamp(p2.y,-.9999,.9999)), lon=atan(p2.x,p2.z);
        float u=(lon/PI+1.)*.5, clat=clamp(lat,-1.4844,1.4844);
        float v=clamp(.5-log(tan(PI*.25+clat*.5))/(2.*PI),.001,.999);
        vec3 baseCol=texture2D(uBase,vec2(u,v)).rgb;
        vec3 col=baseCol;
        float uw=u;
        if(uDB.x<0. && u>.5) uw=u-1.;
        else if(uDB.z>1. && u<.5) uw=u+1.;
        if(uHD>.5 && uw>=uDB.x && uw<=uDB.z && v>=uDB.y && v<=uDB.w){
          vec2 du=vec2((uw-uDB.x)/max(.0001,uDB.z-uDB.x),(v-uDB.y)/max(.0001,uDB.w-uDB.y));
          vec3 detCol=texture2D(uDet,du).rgb;
          // Radial circular lens blend + open-ocean color harmonization eliminates any square tile box seam on water!
          float radMask=smoothstep(.49,.14,length(du-vec2(.5)));
          float detWater=smoothstep(.012,.085,detCol.b-max(detCol.r,detCol.g)*.88);
          float baseWater=smoothstep(.012,.085,baseCol.b-max(baseCol.r,baseCol.g)*.88);
          vec3 harmDet=mix(detCol,mix(detCol,baseCol,.86),detWater*baseWater);
          col=mix(baseCol,harmDet,radMask);
        }
        vec3 sunDir=normalize(vec3(.42,.34,.84));
        float diff=.74+.30*max(dot(n,sunDir),0.);
        vec3 halfV=normalize(sunDir-rd);
        float isWater=smoothstep(.02,.12,col.b-max(col.r,col.g)*.82);
        float spec=pow(max(dot(n,halfV),0.),26.)*isWater*.18;
        float fr=pow(1.-max(dot(n,-rd),0.),3.1);
        gl_FragColor=vec4(col*diff+vec3(.92,.96,1.)*spec+vec3(.22,.58,1.)*fr*.48,1.);
      }`;
      const cmp = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
      this.prog = gl.createProgram();
      gl.attachShader(this.prog, cmp(gl.VERTEX_SHADER, vs));
      gl.attachShader(this.prog, cmp(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(this.prog);
      gl.useProgram(this.prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(this.prog, 'aP');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.u = {};
      ['uR', 'uLat', 'uLon', 'uZoom', 'uTilt', 'uHead', 'uBase', 'uDet', 'uDB', 'uHD'].forEach((k) => { this.u[k] = gl.getUniformLocation(this.prog, k); });
      this.baseTex = this.mkTex(this.baseC);
      this.detTex = this.mkTex(this.detC);
    }
    mkTex(c) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (this.anisoExt && this.maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    upTex(t, c) {
      const gl = this.gl;
      if (!gl || !t) return;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    fetchTile(st, z, x, y, cb) {
      const k = `${st}/${z}/${x}/${y}`;
      if (this.cache.has(k)) {
        const im = this.cache.get(k);
        if (im && im.complete && im.naturalWidth) cb(im, k);
        return;
      }
      if(st==='mkm_satellite' && pack[z+'-'+x+'-'+y]){
        const id=tileId('archive',z,x,y);
        pullTile({id,source:'archive',z,x,y}).then(()=>{const tile=atlasCache.get(id);if(tile){this.cache.set(k,tile);cb(tile,k);}});return;
      }
      if(!navigator.onLine)return;
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { this.cache.set(k, im); cb(im, k); };
      im.onerror = () => { this.cache.set(k, null); };
      im.src = TILE_URLS[st].replace('{z}', z).replace('{y}', y).replace('{x}', x);
    }
    loadBase(st) {
      this.theme = st;
      this.lastDetKey = '';
      this.detBounds = [0, 0, 0, 0];
      this.loadedBaseTiles.clear();
      this.paintProceduralBase(st);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          this.fetchTile(st, 3, x, y, (im, k) => {
            if (this.theme !== st) return;
            this.loadedBaseTiles.add(k);
            this.baseCtx.drawImage(im, x * 256, y * 256, 256, 256);
            this.baseDirty = true;
          });
        }
      }
    }
    updateDet(lat, lon, zoom) {
      if (zoom < 2.1) return;
      const z = zoom >= 6.0 ? 8 : zoom >= 4.9 ? 7 : zoom >= 3.6 ? 6 : 5;
      const n = 1 << z, lr = Math.max(-85, Math.min(85, lat)) * DEG2RAD;
      const normLon = (((lon + 180) % 360) + 360) % 360;
      const cx = Math.floor((normLon / 360) * n);
      const cy = Math.floor((1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * n);
      const sx = cx - 2;
      const sy = Math.max(0, Math.min(n - 4, cy - 2));
      const key = `${this.theme}:${z}:${sx}:${sy}`;
      if (key === this.lastDetKey) return;
      this.lastDetKey = key;
      const u0 = sx / n, v0 = sy / n, u1 = (sx + 4) / n, v1 = (sy + 4) / n;
      this.detBounds = [u0, v0, u1, v1];
      this.detCtx.clearRect(0, 0, 1024, 1024);
      // Seed detail patch cleanly from baseC even when wrapping across the +-180 international date line
      for (let dx = 0; dx < 4; dx++) {
        const wx = ((sx + dx) % n + n) % n;
        this.detCtx.drawImage(this.baseC, (wx / n) * 2048, v0 * 2048, (1 / n) * 2048, (v1 - v0) * 2048, dx * 256, 0, 256, 1024);
      }
      this.detDirty = true;
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          const wx = ((sx + dx) % n + n) % n;
          this.fetchTile(this.theme, z, wx, sy + dy, (im) => {
            if (this.lastDetKey !== key) return;
            this.detCtx.drawImage(im, dx * 256, dy * 256, 256, 256);
            this.detDirty = true;
          });
        }
      }
    }
    setTheme(st) { if (TILE_URLS[st] && st !== this.theme) this.loadBase(st); }
    setCamera(pose) {
      this.cam = { ...pose };
      const gl = this.gl; if (!gl) return;
      // Only resize WebGL framebuffer when dimensions actually change (avoids 60fps reallocation stalls!)
      if (this.canvas.width !== compCanvas.width || this.canvas.height !== compCanvas.height) {
        this.canvas.width = compCanvas.width;
        this.canvas.height = compCanvas.height;
      }
      const w = this.canvas.width, h = this.canvas.height;
      gl.viewport(0, 0, w, h);
      this.updateDet(pose.lat, pose.lon, pose.zoom);
      if (this.baseDirty) { this.upTex(this.baseTex, this.baseC); this.baseDirty = false; }
      if (this.detDirty) { this.upTex(this.detTex, this.detC); this.detDirty = false; }
      gl.useProgram(this.prog);
      gl.uniform2f(this.u.uR, w, h);
      gl.uniform1f(this.u.uLat, pose.lat * DEG2RAD);
      gl.uniform1f(this.u.uLon, pose.lon * DEG2RAD);
      gl.uniform1f(this.u.uZoom, pose.zoom);
      gl.uniform1f(this.u.uTilt, ((pose.pitch ?? 20) * 0.42) * DEG2RAD);
      gl.uniform1f(this.u.uHead, ((pose.bearing ?? 0) * 0.5) * DEG2RAD);
      gl.uniform4fv(this.u.uDB, this.detBounds);
      gl.uniform1f(this.u.uHD, this.detBounds[2] > this.detBounds[0] ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.baseTex); gl.uniform1i(this.u.uBase, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.detTex); gl.uniform1i(this.u.uDet, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    getCurrentCamera() {
      return {
        lat: +this.cam.lat.toFixed(3),
        lon: +this.cam.lon.toFixed(3),
        zoom: +this.cam.zoom.toFixed(2),
        pitch: +(this.cam.pitch ?? 24).toFixed(1),
        bearing: +(this.cam.bearing ?? 0).toFixed(1),
      };
    }
    getCanvas() { return this.canvas; }
    resize() {}
    project(lat, lon, W, H) {
      const cLa = this.cam.lat * DEG2RAD, cLo = this.cam.lon * DEG2RAD, la = lat * DEG2RAD, lo = lon * DEG2RAD;
      const x0 = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo);
      const x1 = x0 * Math.cos(-cLo) + z0 * Math.sin(-cLo), y1 = y0, z1 = -x0 * Math.sin(-cLo) + z0 * Math.cos(-cLo);
      const x2 = x1, y2 = y1 * Math.cos(cLa) - z1 * Math.sin(cLa), z2 = y1 * Math.sin(cLa) + z1 * Math.cos(cLa);
      const alt = 2.6 * Math.pow(0.5, Math.max(this.cam.zoom - 1, 0));
      const tilt = ((this.cam.pitch ?? 20) * 0.42) * DEG2RAD;
      const head = ((this.cam.bearing ?? 0) * 0.5) * DEG2RAD;
      const cT = Math.cos(tilt), sT = Math.sin(tilt), roY = -alt * sT, roZ = 1 + alt * cT;
      const vx = x2, vy = y2 - roY, vz = z2 - roZ;
      if (x2 * -vx + y2 * -vy + z2 * -vz <= 0.05) return { x: -9999, y: -9999, visible: false };
      const dep = vy * sT + vz * (-cT);
      if (dep <= 0.01) return { x: -9999, y: -9999, visible: false };
      const px = (vx * 1.65) / dep, py = ((vy * cT + vz * sT) * 1.65) / dep;
      const cH = Math.cos(-head), sH = Math.sin(-head);
      const mn = Math.min(W, H);
      return { x: W * 0.5 + (px * cH - py * sH) * mn * 0.5, y: H * 0.5 - (px * sH + py * cH) * mn * 0.5, visible: true };
    }
    projectClamped(lat, lon, W, H) {
      const cLa = this.cam.lat * DEG2RAD, cLo = this.cam.lon * DEG2RAD, la = lat * DEG2RAD, lo = lon * DEG2RAD;
      const x0 = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo);
      const x1 = x0 * Math.cos(-cLo) + z0 * Math.sin(-cLo), y1 = y0, z1 = -x0 * Math.sin(-cLo) + z0 * Math.cos(-cLo);
      let x2 = x1, y2 = y1 * Math.cos(cLa) - z1 * Math.sin(cLa), z2 = y1 * Math.sin(cLa) + z1 * Math.cos(cLa);
      const alt = 2.6 * Math.pow(0.5, Math.max(this.cam.zoom - 1, 0));
      const tilt = ((this.cam.pitch ?? 20) * 0.42) * DEG2RAD;
      const head = ((this.cam.bearing ?? 0) * 0.5) * DEG2RAD;
      const cT = Math.cos(tilt), sT = Math.sin(tilt), roY = -alt * sT, roZ = 1 + alt * cT;
      const d = Math.hypot(roY, roZ);
      const uy = roY / d, uz = roZ / d;
      const pPar = y2 * uy + z2 * uz;
      const minPar = 1 / d + 0.004;
      let visible = true;
      if (pPar <= minPar) {
        visible = false;
        let pxp = x2, pyp = y2 - pPar * uy, pzp = z2 - pPar * uz;
        const plen = Math.hypot(pxp, pyp, pzp) || 1;
        pxp /= plen; pyp /= plen; pzp /= plen;
        const hPerp = Math.sqrt(Math.max(0, 1 - minPar * minPar));
        x2 = hPerp * pxp;
        y2 = minPar * uy + hPerp * pyp;
        z2 = minPar * uz + hPerp * pzp;
      }
      const vx = x2, vy = y2 - roY, vz = z2 - roZ;
      const dep = Math.max(0.08, vy * sT + vz * (-cT));
      const px = (vx * 1.65) / dep, py = ((vy * cT + vz * sT) * 1.65) / dep;
      const cH = Math.cos(-head), sH = Math.sin(-head);
      const mn = Math.min(W, H);
      return { x: W * 0.5 + (px * cH - py * sH) * mn * 0.5, y: H * 0.5 - (px * sH + py * cH) * mn * 0.5, visible };
    }
  }

  function buildMLStyle(theme) {
    const isD = theme === 'geopolitik_dark';
    return {
      version: 8, projection: { type: 'globe' },
      sky: { 'sky-color': '#02040a', 'horizon-color': isD ? '#0e3a5c' : '#2563eb', 'sky-horizon-blend': 0.55, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.85, 4.5, 0.5, 6.5, 0] },
      sources: { basemap: { type: 'raster', tiles: [TILE_URLS[theme] || TILE_URLS.mkm_satellite], tileSize: 256, maxzoom: 16 }, world_countries: { type: 'geojson', data: worldGeoJson } },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#02040a' } },
        { id: 'base', type: 'raster', source: 'basemap', paint: { 'raster-fade-duration': 120, 'raster-contrast': 0.08, 'raster-saturation': 0.06 } },
        { id: 'borders', type: 'line', source: 'world_countries', paint: { 'line-color': isD ? 'rgba(148,163,184,0.35)' : 'rgba(255,255,255,0.24)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.7, 5, 1.3] } },
      ],
    };
  }

  let globeCtrl = null;
  function initGlobeController(container, theme, initialCam) {
    const badge = document.getElementById('engineBadge');
    const isIframe = (() => { try { return window.origin === 'null' || window.self !== window.top; } catch { return true; } })();
    if (window.maplibregl && !isIframe) {
      try {
        const map = new window.maplibregl.Map({
          container, style: buildMLStyle(theme), center: [initialCam.lon, initialCam.lat], zoom: initialCam.zoom,
          pitch: Math.min(36, initialCam.pitch ?? 20), bearing: 0, interactive: true, dragRotate: false, pitchWithRotate: false,
          attributionControl: false, fadeDuration: 0,
          preserveDrawingBuffer: true, canvasContextAttributes: { preserveDrawingBuffer: true, antialias: true },
        });
        try { map.dragRotate.disable(); map.touchZoomRotate.disableRotation(); } catch {}
        let lastCam = { ...initialCam, bearing: 0 }, loadedOk = false, fell = false;
        const fallback = () => {
          if (fell) return;
          fell = true;
          try { map.remove(); } catch {}
          classicEngine = new WebGL3DGlobe(container,theme,lastCam); if(!isDoc())globeCtrl=classicEngine;
          if (badge) badge.textContent = 'WebGL 3D Globe';
        };
        const wd = setTimeout(() => { if (!loadedOk) fallback(); }, 2500);
        map.on('error', () => { if (!loadedOk) fallback(); });
        map.on('load', () => { loadedOk = true; clearTimeout(wd); try { map.setProjection({ type: 'globe' }); } catch {} if (badge) badge.textContent = 'MapLibre 3D Globe'; });
        map.on('dragstart', () => { if (!state.isPlaying) state.manualExplore = true; });
        map.on('wheel', () => { if (!state.isPlaying) state.manualExplore = true; });
        return {
          isMapLibre: true, map,
          onGeoLoaded(fc) { try { const s = map.getSource('world_countries'); if (s) s.setData(fc); } catch {} },
          setTheme(t) { map.setStyle(buildMLStyle(t)); },
          setCamera(p) { const clean = { ...p, bearing: 0 }; lastCam = clean; map.jumpTo({ center: [p.lon, p.lat], zoom: Math.max(0.85, Math.min(11, p.zoom)), pitch: Math.max(0, Math.min(42, p.pitch ?? 20)), bearing: 0 }); },
          getCurrentCamera() { const c = map.getCenter(); return { lat: +c.lat.toFixed(3), lon: +c.lng.toFixed(3), zoom: +map.getZoom().toFixed(2), pitch: +map.getPitch().toFixed(1), bearing: 0 }; },
          getCanvas() { return map.getCanvas(); }, resize() { map.resize(); },
          project(lat, lon, W, H) {
            if (!isVisOnGlobe(lat, lon, lastCam.lat, lastCam.lon, lastCam.zoom)) return { x: -9999, y: -9999, visible: false };
            const p = map.project([lon, lat]), rw = Math.max(1, container.clientWidth), rh = Math.max(1, container.clientHeight);
            const sx = (p.x / rw) * W, sy = (p.y / rh) * H;
            return { x: sx, y: sy, visible: Number.isFinite(sx) && Number.isFinite(sy) };
          },
        };
      } catch {}
    }
    if (badge) badge.textContent = 'WebGL 3D Globe';
    return new WebGL3DGlobe(container, theme, initialCam);
  }

  // =========================================================================
  // 4. 100% CONTINUOUS 3D MAP MOTION COMPOSITOR (MKM THINGS STYLE)
  // =========================================================================
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  // Procedural Tactical Effects Library (Radar Sweep, Missile Intercept Dome, Crosshair Lock, Sonar Ping, Fire/Smoke, Mushroom Cloud, Blockade Zone, Cyber Pulse)
  function drawTacticalEffect(ctx, x, y, el, playT, sc, kind, label, color, labelOffsetY = null) {
    const pop = springPop(el / 0.32);
    ctx.save();
    ctx.translate(x, y);
    if (kind === 'radar_sweep') {
      const R = 56 * sc * pop;
      const col = color || '#22c55e';
      ctx.fillStyle = 'rgba(15,23,42,0.42)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      for (let r = 1; r <= 3; r++) {
        ctx.strokeStyle = col; ctx.globalAlpha = 0.42; ctx.lineWidth = 1.4 * sc;
        ctx.beginPath(); ctx.arc(0, 0, R * (r / 3), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
      const ang = (playT * 2.4) % (Math.PI * 2);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, R);
      sg.addColorStop(0, 'rgba(34,197,94,0.55)'); sg.addColorStop(1, 'rgba(34,197,94,0.05)');
      ctx.globalAlpha = 0.85; ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, ang - 0.85, ang); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2.4 * sc;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R); ctx.stroke();
      for (let b = 0; b < 3; b++) {
        const ba = b * 2.1 + 0.6, br = R * (0.35 + b * 0.22);
        const diff = ((ang - ba) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (diff < 1.4) {
          ctx.globalAlpha = 1 - diff / 1.4; ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(Math.cos(ba) * br, Math.sin(ba) * br, 3.5 * sc, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (kind === 'missile_intercept') {
      const R = 52 * sc * pop;
      const col = color || '#38bdf8';
      const dg = ctx.createRadialGradient(0, 6 * sc, 4, 0, 6 * sc, R);
      dg.addColorStop(0, 'rgba(56,189,248,0.06)'); dg.addColorStop(0.75, 'rgba(56,189,248,0.24)'); dg.addColorStop(1, 'rgba(56,189,248,0.68)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, 8 * sc, R, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.6 * sc; ctx.beginPath(); ctx.arc(0, 8 * sc, R, Math.PI, 0); ctx.stroke();
      const cyc = (playT * 0.9) % 1;
      const ix = Math.cos(Math.PI * 1.28) * R, iy = 8 * sc + Math.sin(Math.PI * 1.28) * R;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2 * sc; ctx.setLineDash([5 * sc, 4 * sc]);
      ctx.beginPath(); ctx.moveTo(0, 8 * sc); ctx.quadraticCurveTo(ix * 0.4, iy - 12 * sc, ix * Math.min(1, cyc * 1.4), 8 * sc + (iy - 8 * sc) * Math.min(1, cyc * 1.4)); ctx.stroke();
      ctx.setLineDash([]);
      if (cyc > 0.65) {
        const fl = (1 - (cyc - 0.65) / 0.35);
        ctx.fillStyle = `rgba(254,240,138,${fl})`; ctx.beginPath(); ctx.arc(ix, iy, (8 + (1 - fl) * 14) * sc, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'crosshair_lock') {
      const col = color || '#ef4444';
      const shrink = 1 + Math.max(0, 1 - el / 0.45) * 0.85;
      const R = 36 * sc * shrink, br = 12 * sc;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6 * sc; ctx.shadowColor = col; ctx.shadowBlur = 10 * sc;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx * R, sy * (R - br)); ctx.lineTo(sx * R, sy * R); ctx.lineTo(sx * (R - br), sy * R);
        ctx.stroke();
      });
      ctx.shadowBlur = 0; ctx.lineWidth = 1.4 * sc; ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R * 0.8, 0); ctx.lineTo(-R * 0.25, 0); ctx.moveTo(R * 0.25, 0); ctx.lineTo(R * 0.8, 0);
      ctx.moveTo(0, -R * 0.8); ctx.lineTo(0, -R * 0.25); ctx.moveTo(0, R * 0.25); ctx.lineTo(0, R * 0.8); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3.2 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'sonar_ping') {
      const col = color || '#22d3ee';
      for (let w = 0; w < 3; w++) {
        const t = (playT * 0.7 + w / 3) % 1;
        ctx.strokeStyle = col; ctx.lineWidth = (3.2 - t * 2) * sc; ctx.globalAlpha = (1 - t) * 0.85;
        ctx.beginPath(); ctx.arc(0, 0, (10 + t * 56) * sc, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4.5 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'fire_smoke') {
      for (let i = 0; i < 6; i++) {
        const t = (playT * 0.85 + i / 6) % 1;
        ctx.fillStyle = `rgba(30,41,59,${(1 - t) * 0.62})`;
        ctx.beginPath(); ctx.arc(Math.sin(t * 5 + i) * 10 * sc, -12 * sc - t * 44 * sc, (8 + t * 18) * sc, 0, Math.PI * 2); ctx.fill();
      }
      for (let f = 0; f < 5; f++) {
        const fl = 0.75 + Math.sin(playT * 14 + f * 1.7) * 0.25;
        const fg = ctx.createRadialGradient(0, -6 * sc, 2, 0, -10 * sc, 22 * sc * fl);
        fg.addColorStop(0, '#fef08a'); fg.addColorStop(0.5, '#f97316'); fg.addColorStop(1, 'rgba(220,38,38,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc((f - 2) * 5 * sc, -6 * sc * fl, 16 * sc * fl, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === 'mushroom_cloud') {
      const grow = easeOutCubic(Math.min(1, el / 1.4));
      const h = 62 * sc * grow;
      ctx.fillStyle = 'rgba(254,240,138,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4 * sc, 34 * sc * grow, 10 * sc * grow, 0, 0, Math.PI * 2); ctx.fill();
      const sg = ctx.createLinearGradient(0, 4 * sc, 0, -h);
      sg.addColorStop(0, '#f97316'); sg.addColorStop(0.5, '#94a3b8'); sg.addColorStop(1, '#fef08a');
      ctx.fillStyle = sg; ctx.fillRect(-7 * sc * grow, -h * 0.82, 14 * sc * grow, h * 0.84);
      const cg = ctx.createRadialGradient(0, -h, 4, 0, -h, 32 * sc * grow);
      cg.addColorStop(0, '#fffbeb'); cg.addColorStop(0.45, '#f97316'); cg.addColorStop(0.8, '#7f1d1d'); cg.addColorStop(1, 'rgba(30,41,59,0.2)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, -h, 32 * sc * grow, 18 * sc * grow, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'blockade_zone') {
      const R = 48 * sc * pop, col = color || '#ef4444';
      ctx.fillStyle = 'rgba(220,38,38,0.18)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3 * sc; ctx.setLineDash([8 * sc, 6 * sc]); ctx.lineDashOffset = -playT * 26;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 3.2 * sc; ctx.beginPath(); ctx.moveTo(-12 * sc, -12 * sc); ctx.lineTo(12 * sc, 12 * sc); ctx.moveTo(12 * sc, -12 * sc); ctx.lineTo(-12 * sc, 12 * sc); ctx.stroke();
    } else if (kind === 'cyber_pulse') {
      const col = color || '#a855f7';
      for (let i = 0; i < 3; i++) {
        const t = (playT * 1.2 + i / 3) % 1;
        ctx.strokeStyle = i % 2 === 0 ? col : '#22d3ee'; ctx.lineWidth = 2.2 * sc; ctx.globalAlpha = (1 - t) * 0.9;
        ctx.setLineDash([6 * sc, 4 * sc]); ctx.beginPath(); ctx.arc(0, 0, (12 + t * 46) * sc, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.arc(0, 0, 5 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'storm_cyclone') {
      const R = 58 * sc * pop;
      ctx.rotate(playT * 2.1);
      for (let arm = 0; arm < 4; arm++) {
        ctx.save(); ctx.rotate(arm * Math.PI * 0.5);
        ctx.strokeStyle = 'rgba(226,232,240,0.72)'; ctx.lineWidth = 4.5 * sc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(10 * sc, 0, R * 0.55, 0, Math.PI * 1.15); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.beginPath(); ctx.arc(0, 0, 10 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'earthquake_ripple' || kind === 'tsunami_wave') {
      const col = kind === 'tsunami_wave' ? (color || '#0ea5e9') : (color || '#f97316');
      for (let w = 0; w < 4; w++) {
        const t = (playT * 0.85 + w / 4) % 1;
        ctx.strokeStyle = col; ctx.lineWidth = (4.2 - t * 2.5) * sc; ctx.globalAlpha = (1 - t) * 0.9;
        ctx.beginPath(); ctx.arc(0, 0, (8 + t * 68) * sc, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, 6 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'airstrike_barrage') {
      const offsets = [[-22, -14], [18, -10], [-8, 16], [24, 14], [0, -2]];
      offsets.forEach(([ox, oy], idx) => {
        const cycle = (playT * 1.15 + idx * 0.22) % 1.4;
        if (cycle < 1.1) drawExplosion(ctx, ox * sc, oy * sc, cycle, 0.55 * sc, idx * 19 + 7);
      });
    } else if (kind === 'no_fly_zone' || kind === 'a2ad_bubble') {
      const R = 58 * sc * pop, col = kind === 'a2ad_bubble' ? (color || '#f97316') : (color || '#ef4444');
      const bg = ctx.createRadialGradient(0, 0, 6, 0, 0, R);
      bg.addColorStop(0, kind === 'a2ad_bubble' ? 'rgba(249,115,22,0.12)' : 'rgba(239,68,68,0.12)');
      bg.addColorStop(1, kind === 'a2ad_bubble' ? 'rgba(249,115,22,0.38)' : 'rgba(239,68,68,0.38)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3 * sc; ctx.setLineDash([10 * sc, 6 * sc]); ctx.lineDashOffset = -playT * 22;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      if (kind === 'no_fly_zone') {
        ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 3 * sc;
        ctx.beginPath(); ctx.arc(0, 0, 16 * sc, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-11 * sc, -11 * sc); ctx.lineTo(11 * sc, 11 * sc); ctx.stroke();
      }
    } else if (kind === 'spotlight') {
      const R = 64 * sc * pop;
      const sg = ctx.createRadialGradient(0, 0, 8 * sc, 0, 0, R);
      sg.addColorStop(0, 'rgba(254,240,138,0.45)'); sg.addColorStop(0.65, 'rgba(250,204,21,0.12)'); sg.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.2 * sc; ctx.beginPath(); ctx.arc(0, 0, R * 0.65, 0, Math.PI * 2); ctx.stroke();
    }
    if (label) {
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      const txt = String(label).toUpperCase();
      ctx.font = `900 ${Math.round(11.5 * sc)}px Montserrat,sans-serif`;
      const pw = ctx.measureText(txt).width + 16 * sc, ph = 21 * sc, ly = labelOffsetY != null ? labelOffsetY : 44 * sc;
      ctx.fillStyle = 'rgba(9,13,22,0.9)'; ctx.strokeStyle = color || '#ef4444'; ctx.lineWidth = 1.4 * sc;
      roundRectPath(ctx, -pw * 0.5, ly, pw, ph, 10 * sc); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, ly + ph * 0.5 + 0.5);
    }
    ctx.restore();
  }

  // NATO APP-6 Military Symbol Renderer
  function drawNatoUnit(ctx, x, y, el, sc, affiliation, symbol, echelon, label) {
    const pop = springPop(el / 0.34);
    const aff = String(affiliation || 'friendly').toLowerCase();
    const fill = aff === 'hostile' ? 'rgba(220,38,38,0.88)' : aff === 'neutral' ? 'rgba(22,163,74,0.88)' : aff === 'unknown' ? 'rgba(234,179,8,0.88)' : 'rgba(37,99,235,0.88)';
    const w = 44 * sc, h = 30 * sc;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 12 * sc; ctx.shadowOffsetY = 4 * sc;
    ctx.fillStyle = fill; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.4 * sc;
    if (aff === 'hostile') {
      ctx.beginPath(); ctx.moveTo(0, -h * 0.82); ctx.lineTo(w * 0.65, 0); ctx.lineTo(0, h * 0.82); ctx.lineTo(-w * 0.65, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, 3 * sc); ctx.fill(); ctx.stroke();
    }
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    const sym = String(symbol || 'infantry').toLowerCase();
    ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2.2 * sc;
    const sw = aff === 'hostile' ? w * 0.34 : w * 0.44, sh = aff === 'hostile' ? h * 0.36 : h * 0.42;
    if (sym === 'infantry' || sym === 'mechanized') {
      ctx.beginPath(); ctx.moveTo(-sw, -sh); ctx.lineTo(sw, sh); ctx.moveTo(sw, -sh); ctx.lineTo(-sw, sh); ctx.stroke();
    }
    if (sym === 'armor' || sym === 'mechanized') {
      ctx.beginPath(); ctx.ellipse(0, 0, sw * 0.72, sh * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (sym === 'artillery') {
      ctx.beginPath(); ctx.arc(0, 0, 5.5 * sc, 0, Math.PI * 2); ctx.fill();
    } else if (sym === 'air_defense') {
      ctx.beginPath(); ctx.arc(0, sh * 0.55, sw * 0.7, Math.PI, 0); ctx.stroke();
    } else if (sym === 'recon') {
      ctx.beginPath(); ctx.moveTo(-sw, sh); ctx.lineTo(sw, -sh); ctx.stroke();
    } else if (sym === 'special_forces') {
      ctx.font = `900 ${Math.round(12 * sc)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SF', 0, 1);
    } else if (sym === 'missile') {
      ctx.beginPath(); ctx.moveTo(0, -sh * 0.8); ctx.lineTo(5 * sc, sh * 0.6); ctx.lineTo(-5 * sc, sh * 0.6); ctx.closePath(); ctx.fill();
    }
    if (echelon) {
      const echMap = { brigade: 'X', division: 'XX', corps: 'XXX', regiment: 'III', battalion: 'II', company: 'I' };
      const et = echMap[String(echelon).toLowerCase()] || String(echelon).toUpperCase().slice(0, 3);
      ctx.font = `900 ${Math.round(11 * sc)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#fef08a';
      ctx.lineWidth = 3 * sc; ctx.strokeStyle = '#090d16'; ctx.strokeText(et, 0, -h * 0.86); ctx.fillText(et, 0, -h * 0.86);
    }
    if (label) {
      const txt = String(label).toUpperCase();
      ctx.font = `800 ${Math.round(10.5 * sc)}px Montserrat,sans-serif`;
      const pw = ctx.measureText(txt).width + 14 * sc, ph = 19 * sc, ly = h * 0.68 + 6 * sc;
      ctx.fillStyle = 'rgba(9,13,22,0.88)'; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2 * sc;
      roundRectPath(ctx, -pw * 0.5, ly, pw, ph, 9 * sc); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, ly + ph * 0.5 + 0.5);
    }
    ctx.restore();
  }

  function drawExplosion(ctx, x, y, el, sc = 1, seed = 1) {
    if (el < 0 || el > 2.6) return;
    ctx.save(); ctx.translate(x, y);
    if (el < 0.75) {
      const p = easeOutCubic(el / 0.75);
      ctx.strokeStyle = `rgba(254,240,138,${(1 - p) * 0.85})`;
      ctx.lineWidth = (5 - p * 3.5) * sc;
      ctx.beginPath(); ctx.arc(0, 0, (14 + p * 96) * sc, 0, Math.PI * 2); ctx.stroke();
    }
    const sf = el > 1.35 ? clamp01(1 - (el - 1.35) / 1.25) : 1;
    for (let i = 0; i < 11; i++) {
      const a = detHash(seed + i * 3.1) * Math.PI * 2;
      const d = (8 + detHash(seed + i * 7.3) * 34) * easeOutCubic(Math.min(1, el / 1.1)) * sc;
      const r = (14 + detHash(seed + i * 5.9) * 20) * (0.45 + 0.8 * easeOutCubic(Math.min(1, el / 0.9))) * sc;
      ctx.fillStyle = `rgba(24,28,38,${sf * 0.62})`;
      ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.6 - el * (18 + detHash(seed + i * 11.7) * 26) * sc, r, 0, Math.PI * 2); ctx.fill();
    }
    if (el < 1.35) {
      const fp = springPop(el / 0.25), ff = el > 0.55 ? clamp01(1 - (el - 0.55) / 0.8) : 1, cr = 52 * fp * sc;
      const g = ctx.createRadialGradient(0, -4 * sc, 4 * sc, 0, -4 * sc, cr);
      g.addColorStop(0, `rgba(255,255,235,${ff})`); g.addColorStop(0.28, `rgba(250,204,21,${ff * 0.95})`);
      g.addColorStop(0.62, `rgba(249,115,22,${ff * 0.85})`); g.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -4 * sc, cr, 0, Math.PI * 2); ctx.fill();
    }
    if (el < 0.95) {
      const spf = 1 - el / 0.95;
      for (let k = 0; k < 14; k++) {
        const a = detHash(seed + k * 19.3) * Math.PI * 2, sp = (55 + detHash(seed + k * 23.1) * 95) * sc;
        ctx.fillStyle = `rgba(254,240,138,${spf})`;
        ctx.beginPath(); ctx.arc(Math.cos(a) * sp * easeOutCubic(el / 0.95), Math.sin(a) * sp * easeOutCubic(el / 0.95) + el * el * 45 * sc, 2.6 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
  function computeShake(sc, localT) {
    let mag = 0, flash = 0;
    for (const a of sc.assets || []) {
      const d = resolveAssetDelay(sc, a);
      if (a.type === 'explosion') {
        const el = localT - d;
        if (el >= 0 && el < 0.5) { mag = Math.max(mag, (1 - el / 0.5) * 12 * (a.scale || 1)); flash = Math.max(flash, clamp01(1 - el / 0.22) * 0.32); }
      } else if (a.type === 'unit_move' && MISSILE_UNITS.has(a.unit) && a.explodeOnImpact !== false) {
        const el = localT - (d + getEffectiveMoveDuration(sc, a, d));
        if (el >= 0 && el < 0.52) { mag = Math.max(mag, (1 - el / 0.52) * 14); flash = Math.max(flash, clamp01(1 - el / 0.24) * 0.36); }
      } else if (a.type === 'hook_banner') {
        const el = localT - d;
        if (el >= 0.08 && el < 0.30) mag = Math.max(mag, (1 - (el - 0.08) / 0.22) * 5.5);
      }
    }
    return mag <= 0.1 ? { sx: 0, sy: 0, flash } : { sx: Math.sin(localT * 68) * mag, sy: Math.cos(localT * 83) * mag, flash };
  }

  const pack=resources.atlas;
  // Dokumenter. Zoom dihitung relatif pada sisi pendek video, terlepas dari ukuran layar.
  const $id = id => document.getElementById(id);
  const bound = (v,a,b) => Math.max(a,Math.min(b,v));
  const easeGeo = x => (x=clamp01(x),x*x*x*(10+x*(6*x-15)));
  const mY = lat => .5 - Math.asinh(Math.tan(bound(lat,-85.0511,85.0511)*DEG2RAD))/(2*Math.PI);
  const mLat = y => Math.atan(Math.sinh(Math.PI*(1-2*y)))*RAD2DEG;
  const wrapLon = lon=>((lon+180)%360+360)%360-180;
  const isDoc=()=>state.project.look==='doc';
  const delayMs=ms=>new Promise(ok=>setTimeout(ok,ms));
  function docPose(sc,end=false) {
    const b=sc.camera || {}, motion=sc.cameraMotion;
    const step=({zoom_in_dramatic:.46,orbital_dive:.24,zoom_out_reveal:-.42,theater_pullback:-.32,closing_fade:-.18,tactical_drift:.095,still:0})[motion]??.08;
    const zoom=bound((+b.zoom||4)+(end?(sc.docPush??step):0),1.55,15);
    return {lat:bound(+b.lat||0,-81,81),lon:wrapLon(+b.lon||0),zoom,pitch:bound(+b.pitch||0,0,42),bearing:bound(+b.bearing||0,-180,180)+(end?(+sc.docTurn||0):0)};
  }
  function docCamera(scenes,idx,t) {
    const sc=scenes[idx], dur=Math.max(1,sc.duration||4), target=docPose(sc), end=docPose(sc,true);
    let start=idx?docPose(scenes[idx-1],true):{...target,zoom:Math.max(1.55,target.zoom-(sc.cameraMotion==='orbital_dive'?2.65:sc.cameraMotion==='still'?0:.4)),pitch:0};
    const follow=(s,time)=>s.cameraMotion==='follow_route'?routeCam(s,time):null;
    const last=idx&&follow(scenes[idx-1],scenes[idx-1].duration);
    if(last) start={...start,lat:last.lat,lon:last.lon,zoom:last.zoom};
    const transit=bound(sc.docFly??(sc.cameraMotion==='orbital_dive'?1.25:.91),0,dur*.78);
    const f=transit>0?easeGeo(t/transit):1;
    const drift=clamp01((t-transit*.55)/Math.max(.1,dur-transit*.55));
    const q=drift*drift*(3-2*drift);
    const dest=follow(sc,t);
    if(dest) { target.lat=dest.lat; target.lon=dest.lon; target.zoom=end.zoom=dest.zoom; }
    // Interpolate position in projected space. Pan mostly at the wider scale.
    const gap=target.zoom-start.zoom;
    const pan=Math.abs(gap)<.001?f:(1-Math.pow(2,-gap*f))/(1-Math.pow(2,-gap));
    const dist=Math.max(Math.abs(mY(start.lat)-mY(target.lat)),Math.abs(wrapLon(target.lon-start.lon))/360);
    const dive=Math.max(0,Math.min(start.zoom,target.zoom)-Math.log2(1/Math.max(1e-7,dist))+.8);
    return {lat:mLat(lerp(mY(start.lat),mY(target.lat),pan)),lon:lerpLon(start.lon,target.lon,pan),
      zoom:bound(lerp(start.zoom,lerp(target.zoom,end.zoom,q),f)-dive*4*f*(1-f),1.55,15),
      pitch:lerp(start.pitch,target.pitch,f),bearing:start.bearing+wrapLon(target.bearing-start.bearing)*f+q*(end.bearing-target.bearing)};
  }
  function viewport(cam,w,h) {
    const r=-cam.bearing*DEG2RAD,c=Math.cos(r),s=Math.sin(r),k=Math.cos(cam.pitch*.75*DEG2RAD);
    const size=Math.min(w,h)*2**cam.zoom/Math.max(.26,Math.cos(cam.lat*DEG2RAD));
    const cx=cam.lon/360+.5,cy=mY(cam.lat);
    const dx=(Math.abs(w*c)+Math.abs(h*s))*.5/size, dy=(Math.abs(w*s)+Math.abs(h*c))*.5/(size*k);
    const project=(lat,lon)=>{
      let x=wrapLon(lon-cam.lon)*size/360,y=(mY(lat)-cy)*size*k;
      return {x:w*.5+x*c-y*s,y:h*.5+x*s+y*c,visible:Number.isFinite(x+y)};
    };
    return {cx,cy,dx,dy,size,project,c,s,r,k,w,h};
  }
  const nasaPrefix='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';
  const atlasSources={
    archive:z=>nasaPrefix+(z<=8?'BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/':'Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual/default/2000-12-01/GoogleMapsCompatible_Level12/')+'{z}/{y}/{x}.jpeg'
  };
  const atlasCache=new Map(), pendingTiles=new Map(), attempts=new Map();
  let atlasRevision=0, freezeTiles=false, activeFetch=0, onlineErrors=0, atlasCounter=0;
  const queueTiles=[];
  const tileId=(src,z,x,y)=>src+'/'+z+'-'+x+'-'+y;
  const bundled='archive';
  const sourceId=()=>state.project.mapTheme!=='mkm_satellite'?state.project.mapTheme:(state.project.source||'online')==='online'?'mkm_satellite':bundled;
  function installTile(id,img) {
    atlasCache.set(id,img);atlasRevision++;
    if(!state.isEncoding && atlasCache.size>1550) {
      for(const key of atlasCache.keys()) if(!pack[key.split('/')[1]]||!key.startsWith('archive/')){atlasCache.delete(key);break;}
    }
  }
  function tileTasks(view,source,z) {
    const {cx,cy,dx,dy}=view,n=2**z, tasks=[];
    for(let row=Math.max(0,Math.floor((cy-dy)*n));row<=Math.min(n-1,Math.floor((cy+dy)*n));row++){
      for(let col=Math.floor((cx-dx)*n);col<=Math.floor((cx+dx)*n);col++) {
        const x=((col%n)+n)%n;
        tasks.push({id:tileId(source,z,x,row),source,z,x,y:row,col});
      }
    }
    return tasks;
  }
  const tileLevel=(v,src)=>bound(Math.round(Math.log2(v.size/256)),3,src==='archive'?12:16);
  function pullTile(task) {
    const {id,source,z,x,y}=task;
    if(atlasCache.has(id)||freezeTiles) return Promise.resolve();
    if(pendingTiles.has(id))return pendingTiles.get(id);
    const local=source==='archive'&&pack[id.split('/')[1]];
    if(!local&&(!navigator.onLine||(state.project.source==='local'&&source==='archive')||(!state.isEncoding&&onlineErrors>=12)||attempts.get(id)>Date.now()))return Promise.resolve();
    let resolve;const promise=new Promise(r=>resolve=r);pendingTiles.set(id,promise);
    const run=()=>{
      const im=new Image(); let done=false;
      if(!local){im.crossOrigin='anonymous';activeFetch++;}
      const finish=ok=>{
        if(done)return;done=true;
        if(ok&&im.naturalWidth&&!freezeTiles){installTile(id,im);if(!local)onlineErrors=0;}
        else if(!ok&&!local){onlineErrors++;attempts.set(id,Date.now()+20000);}
        pendingTiles.delete(id);resolve();
        if(!local){activeFetch--;clearTimeout(timer);queueTiles.shift()?.();}
      };
      let timer;
      if(!local)timer=setTimeout(()=>{finish(false);im.src='';},8000);
      im.onload=()=>finish(true);im.onerror=()=>finish(false);
      im.src=local?'data:image/jpeg;base64,'+local:(source==='archive'?atlasSources.archive(z):TILE_URLS[source]).replace('{x}',x).replace('{y}',y).replace('{z}',z);
    };
    if(local||activeFetch<8)run();else queueTiles.push(run);
    return promise;
  }
  function packedTasks(v) {
    const list=[], zMax=bound(Math.ceil(Math.log2(v.size/256)) + 1,3,12);
    for(const z of [3,6,8,9,10,11,12]) if(z<=zMax) {
      for(const item of tileTasks(v,'archive',z)) if(pack[item.id.split('/')[1]])list.push(item);
    }
    return list;
  }
  function mapTasks(v) {
    const src=sourceId(), list=packedTasks(v);
    if(src!=='archive'||state.project.source!=='local'){
      const z=tileLevel(v,src);
      list.push(...tileTasks(v,src,z));
      if(z>3&&Math.log2(v.size/256)<z-.12)list.push(...tileTasks(v,src,z-1));
    }
    return list;
  }
  // Global cache of decoded, georeferenced images. Draw available ancestors behind every missing tile.
  function drawMap(ctx,v) {
    const {cx,cy,size,r,k,w,h}=v, src=sourceId();
    const zoom=Math.log2(size/256);
    let level=tileLevel(v,src),ready=0,required=0,shown=0;
    ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate(r);ctx.scale(1,k);
    ctx.fillStyle='#102942';ctx.fillRect(-w-h,-w-h,(w+h)*2,(w+h)*2);
    ctx.imageSmoothingQuality=state.isEncoding?'medium':'low';
    // Slight overdraw suppresses hairline seams between subpixel tile edges.
    const layer=(id,z,alpha=1,network=false)=>{
      if(alpha<=0)return;
      ctx.globalAlpha=alpha;
      const span=size/2**z;
      for(const task of tileTasks(v,id,z)){
        const key=task.id, found=atlasCache.get(key);
        if(network){required++;if(found)ready++;}
        if(!found){
          if(!freezeTiles&&(network||(id==='archive'&&pack[key.split('/')[1]])))pullTile(task);
          continue;
        }
        if(network)shown++;
        const x=task.col*span-cx*size, y=task.y*span-cy*size;
        if(span>150000 && !r) {
          const left=Math.round(x),top=Math.round(y*k),right=Math.round(x+span),bottom=Math.round((y+span)*k);
          ctx.drawImage(found,left,top/k,right-left,(bottom-top)/k);
        }else ctx.drawImage(found,x-.58,y-.58,span+1.16,span+1.16);
      }
    };
    const packedOnly=src==='archive'&&state.project.source==='local';
    for(const z of [3,6,8,9,10,11,12]) {
      if(z>zoom+1.55&&z>3)break;
      const fade={6:5.45,8:7.0,9:8.46,10:9.45,11:10.46,12:11.46}[z];
      layer('archive',z,z===3?1:easeGeo((zoom-fade)/.55),false);
    }
    if(!packedOnly){
      // Keep previously loaded online zooms under the current level.
      const alpha=level===3?1:easeGeo((zoom-level+.5)/.38);
      if(alpha<1)layer(src,level-1,1,true);
      else for(let z=Math.max(3,level-2);z<level;z++)layer(src,z,1,false);
      layer(src,level,Math.max(.002,alpha),true);
    }
    ctx.restore();
    const meter=$id('tileNote');
    if(meter&&!state.isEncoding){
      const localFine=packedOnly&&tileTasks(v,'archive',bound(level,6,12)).some(t=>pack[t.id.split('/')[1]]);
      const current=packedOnly?(level>6&&!localFine&&![7].includes(level)?'Detail terbatas · pilih peta daring':'NASA  ·  Atlas lokal'):ready===required?(src==='archive'?'NASA  ·  GIBS':'Esri  ·  Peta siap'):'Peta HD  ·  '+ready+'/'+required+(onlineErrors||!navigator.onLine?'  ·  cadangan NASA':'');
      if(meter.textContent!==current)meter.textContent=current;
    }
    return (!packedOnly&&shown)?src:'archive';
  }
  const outlineMemo=new Map();
  function getEdges(a,b) {
    const key=[a,b].sort().join('/');
    if(outlineMemo.has(key))return outlineMemo.get(key);
    const code=p=>p[0]+','+p[1], keys=new Set(), output=[];
    for(const r of worldRingsByIso.get(a)||[])for(let i=1;i<r.length;i++)keys.add([code(r[i-1]),code(r[i])].sort().join('|'));
    for(const r of worldRingsByIso.get(b)||[]){
      let line=null;
      for(let i=1;i<r.length;i++){
        if(keys.has([code(r[i-1]),code(r[i])].sort().join('|'))){
          if(!line){line=[r[i-1]];output.push(line);}line.push(r[i]);
        }else line=null;
      }
    }
    outlineMemo.set(key,output);return output;
  }
  function drawGeoline(ctx,paths,project,t,k,col='#fff9b4') {
    if(t<=0)return;
    let total=0;
    const lines=paths.map(r=>r.map(([lon,lat],i)=>{const p=project(lat,lon);if(i)total+=sphAngDeg(lat,lon,r[i-1][1],r[i-1][0]);return {...p,d:total};}));
    const upto=clamp01(t)*total;
    ctx.save();ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round';
    for(const ln of lines)for(let i=0;i<ln.length;i++){
      const p=ln[i];
      if(!i){ctx.moveTo(p.x,p.y);continue;}
      const q=ln[i-1];if(q.d>=upto)break;
      const f=clamp01((upto-q.d)/Math.max(.0000001,p.d-q.d));ctx.lineTo(lerp(q.x,p.x,f),lerp(q.y,p.y,f));
    }
    ctx.shadowColor='#ff8908';ctx.shadowBlur=11*k;ctx.strokeStyle='#ffab1c';ctx.lineWidth=8*k;ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle=col;ctx.lineWidth=4.7*k;ctx.stroke();ctx.restore();
  }
  const ringMemo=new WeakMap();
  function traceRing(ctx,ring,v) {
    let meta=ringMemo.get(ring);
    if(!meta){
      let left=1,right=0,top=1,bottom=0,prev=null;
      const xy=[];
      for(let [lon,lat] of ring){
        let x=.5+lon/360,y=mY(lat);
        if(prev!=null)x+=Math.round(prev-x);
        prev=x;left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);xy.push([x,y]);
      }
      meta={left,right,top,bottom,xy};ringMemo.set(ring,meta);
    }
    const {left,right,top,bottom,xy}=meta,{cx,cy,dx,dy,size,k,c,s,w,h}=v;
    const shift=Math.round(cx-(left+right)/2);
    if(left+shift>cx+dx||right+shift<cx-dx||top>cy+dy||bottom<cy-dy||Math.max(right-left,bottom-top)*size<.8)return false;
    let lastX=Infinity,lastY=Infinity;
    for(let i=0;i<xy.length;i++){
      const x=(xy[i][0]+shift-cx)*size, y=(xy[i][1]-cy)*size*k;
      if(Math.abs(x-lastX)+Math.abs(y-lastY)<.6)continue;
      lastX=x;lastY=y;
      const xx=w*.5+c*x-s*y,yy=h*.5+s*x+c*y;
      if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
    }
    ctx.closePath();return true;
  }
  const geoPalette=['#11b6ad','#ef764b','#546de7','#efc34d','#9f62ff'];
  function docFlag(ctx,p,iso,k,alpha,dir) {
    const bmp=getFlagBitmap(iso);if(!bmp||alpha<=0)return;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(k,k);ctx.globalAlpha=clamp01(alpha);
    const height=82*(.83+.17*alpha),w=66,h=35, x=dir?-w:0;
    ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=5*k;ctx.shadowOffsetY=2*k;
    ctx.fillStyle='#212126';ctx.fillRect(-2,-height-2,4,height+3);
    ctx.fillStyle='white';ctx.fillRect(-1,-height-1,1.9,height);
    ctx.drawImage(bmp,x,-height,w,h);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.lineWidth=1.6;ctx.strokeStyle='rgba(10,8,7,.85)';ctx.strokeRect(x,-height,w,h);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,2.6,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function docText(ctx,text,x,y,fs,rot=0,color='#fff',limit=Infinity) {
    ctx.save();ctx.translate(x,y);ctx.rotate(rot*DEG2RAD);
    ctx.font='italic 900 '+fs+'px Merriweather, Georgia, serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.strokeStyle='rgba(12,10,10,.96)';ctx.lineWidth=fs*.19;
    ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=.11*fs;ctx.shadowOffsetY=.1*fs;
    const width=Math.min(limit,ctx.measureText(text).width+1);
    ctx.strokeText(text,0,0,width);ctx.shadowColor='transparent';ctx.fillStyle=color;ctx.fillText(text,0,0,width);
    ctx.restore();
  }
  function docLayers(ctx,sc,p,i,t,v,k) {
    const {w,h,project}=v, prev=p.scenes[i-1], flags=[];
    gsWater(ctx,sc,v,k);const diagram=layoutKind(sc);
    const hs=sc.highlights||[],remaining=new Set(hs.map(a=>a.iso));
    const glow=(sc.showEdge??p.showEdge) && hs.length>=2;
    const drawHl=(a,alpha)=>{
      if(alpha<=0)return;
      const rings=worldRingsByIso.get(normalizeIso(a.iso));if(!rings)return;
      ctx.save();
      const cut=waterByName.get(sc.water);
      if(!sc.noWater&&cut?.type==='lake'){ctx.beginPath();ctx.rect(0,0,w,h);lakePath(ctx,cut,v);ctx.clip('evenodd');}
      ctx.beginPath();let seen=false;
      for(const r of rings)if(traceRing(ctx,r,v))seen=true;
      if(seen){
        ctx.fillStyle=a.color||'#eb222a';ctx.globalAlpha=bound((a.opacity??.77)*alpha*(enhanced(sc)&&a.directed&&allArt(sc).length?.36:1),0,1);ctx.fill('evenodd');
        ctx.lineWidth=1.9*k;ctx.lineJoin='round';ctx.strokeStyle='#211810';ctx.globalAlpha=.85*alpha;ctx.stroke();
      }
      ctx.restore();
    };
    if(t<.32)for(const a of prev?.highlights||[])if(!remaining.has(a.iso))drawHl(a,1-easeGeo(t/.32));
    const starts=[];
    for(const [ii,a] of hs.entries()){
      const old=!a.repeat&&prev?.highlights?.find(o=>o.iso===a.iso);
      const start=old?0:resolveAssetDelay(sc,{delay:a.delay??ii*.45,triggerWord:a.triggerWord});
      starts.push(start);
      const alpha=old?1:easeGeo((t-start)/.32);
      const c=COUNTRY_BY_ISO[normalizeIso(a.iso)];
      drawHl(a,alpha);
      if((!enhanced(sc)||!a.directed||!allArt(sc).length&&sc.layout.style!=="data")&&c&&(a.pin??a.flagFill??false))flags.push([project(a.lat??c.lat,a.lon??c.lon),a.iso,k,old?1:easeOutCubic((t-start-.08)/.35),!!a.left]);
    }
    const regions=sc.regions||[];
    for(const a of regions){
      const alpha=easeGeo((t-resolveAssetDelay(sc,a))/.32);
      if(!alpha)continue;
      ctx.save();ctx.globalAlpha=alpha*(a.opacity??.77);
      ctx.beginPath();for(const ring of a.rings)traceRing(ctx,ring,v);
      ctx.fillStyle=a.color;ctx.fill('evenodd');ctx.globalAlpha=alpha;ctx.strokeStyle='#161913';ctx.lineWidth=1.6*k;ctx.stroke();ctx.restore();
    }
    if(glow) {
      const edges=getEdges(hs[0].iso,hs[1].iso);
      drawGeoline(ctx,edges,project,easeGeo((t-(sc.edgeDelay??(Math.max(...starts.slice(0,2))+.22)))/.9),k);
    }
    renderWater(ctx,sc,t,v,k);
    if(enhanced(sc))gsSupplement(ctx,sc,t,v,k);else{
    if(!allArt(sc).some(a=>['sea','air','ground','event'].includes(artDict.get(a.id)?.group)))drawConnection(ctx,sc,t,v,k);
    renderArt(ctx,sc,t,v,k);
    }
    drawActiveFillers(ctx,sc,t,v,k);
    if(!['focus','flow','compare','time','lanes','field'].includes(diagram)){
    for(const f of flags)if(f[0].x>k*6&&f[0].x<w-k*6&&f[0].y>k*62&&f[0].y<h*.725)docFlag(ctx,...f);
    for(const a of sc.assets||[]){
      if(enhanced(sc)&&a.directed&&!a.manual&&a.type==='map_label'&&((sc.illustration||sc.highlights?.length>1)&&!sc.link&&cleanName(a.label)===cleanName(sc.layout.place)||diagram==='data'))continue;
      if(!['map_label','flagpole','flag_token','border_trace'].includes(a.type))continue;
      const el=t-resolveAssetDelay(sc,a);if(el<0)continue;
      const point=project(+a.lat,+a.lon),fade=easeOutCubic(el/.28)*(a.until?1-easeGeo((t-a.until)/.22):1);
      if(a.type==='border_trace'){drawGeoline(ctx,[(a.path||[]).map(([la,lo])=>[lo,la])],project,easeGeo(el/(a.duration||1.1)),k,a.color);continue;}
      if(!point.visible)continue;
      if(a.type!=='map_label'){if(!hs.some(h=>h.iso===a.iso&&(h.pin??h.flagFill)))docFlag(ctx,point,a.iso||a.flagIso,k,fade,false);continue;}
      if(point.x<-5||point.x>w+5||point.y<0||point.y>h*(p.showCaptions ? .7:.94))continue;
      ctx.save();ctx.globalAlpha=fade;
      const size=bound(a.scale||1,.65,1.8)*k*26;
      const dx=(a.dx||0)*k,dy=(a.dy||0)*k;
      const artTitle=!enhanced(sc)&&!!sc.illustration&&!sc.link&&a.directed&&Math.abs(point.x-w*.5)<w*.16&&Math.abs(point.y-h*.5)<h*.16;
      const tx=artTitle?w*.5:bound(point.x+dx,w*.238,w*.762);
      let ty=artTitle?h*.16:bound(point.y+dy,h*.06,h*.68);
      if(artTitle){
        ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='800 '+(13*k)+'px Inter,sans-serif';ctx.letterSpacing=(2.1*k)+'px';
        ctx.fillStyle='#ffffff';ctx.lineWidth=4*k;ctx.lineJoin='round';ctx.strokeStyle='#0e1f2fcc';
        const note='ILUSTRASI';ctx.strokeText(note,tx,ty-35*k);ctx.fillText(note,tx,ty-35*k);
        ctx.restore();
      }
      if((dx||dy)&&!artTitle){
        ctx.save();ctx.strokeStyle='#261d16';ctx.lineWidth=6*k;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(point.x,point.y);ctx.lineTo(lerp(point.x,tx,.90),lerp(point.y,ty,.90));ctx.stroke();
        ctx.strokeStyle='#fff';ctx.lineWidth=3*k;ctx.stroke();
        ctx.beginPath();ctx.arc(point.x,point.y,7*k,0,2*Math.PI);ctx.fillStyle='#dc2922';ctx.fill();ctx.stroke();ctx.restore();
      }
      docText(ctx,a.label||a.text||'',tx,ty,size,a.rotation||0,a.color||'#fff',w*.46);ctx.restore();
    }
    }
    if(!['flow','compare','time'].includes(diagram))renderMeasure(ctx,sc,t,v,k);
    if(sc.pie&&regions.length>1) {
      const total=regions.reduce((s,a)=>s+(+a.value||0),0);
      if(total>0&&regions.filter(x=>+x.value>0).length>=2){
        ctx.save();ctx.translate(w*.18,h*.47);let angle=-Math.PI*.5;
        const rad=65*k;
        for(const a of regions){
          const share=(+a.value||0)/total,arc=Math.PI*2*share;
          const f=easeOutCubic((t-resolveAssetDelay(sc,a))/.45);
          if(f>0&&arc>0){
            ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,rad,angle,angle+f*arc);ctx.closePath();
            ctx.fillStyle=a.color;ctx.fill();ctx.strokeStyle='#262421';ctx.lineWidth=1.4*k;ctx.stroke();
            if(f>.95&&share>.1)docText(ctx,Math.round(share*100)+'%',rad*.62*Math.cos(angle+arc/2),rad*.62*Math.sin(angle+arc/2),14*k);
          }angle+=arc;
        }
        ctx.restore();
      }
    }
  }
  function docCaptions(ctx,sc,p,t,w,h,k) {
    const words=getSceneWordTimings(sc);if(!words.length||t<words[0].start-.06)return;
    const size=bound(p.captionSize||28,18,44)*k, max=Math.min(w*.73,405*k);
    ctx.save();ctx.font='italic 900 '+size+'px Merriweather,Georgia,serif';
    const groups=[];let group=[],line=[];
    for(let i=0;i<words.length;i++){
      const item=words[i];
      const breakHere=line.length&&(ctx.measureText([...line,item].map(a=>a.word).join(' ')).width>max||line.length>=6);
      if(breakHere){group.push(line);line=[];}
      if(group.length===2){groups.push(group);group=[];}
      line.push(item);
      if(/[.!?;]$/.test(item.word)&&line.length>=1){group.push(line);groups.push(group);group=[];line=[];}
    }
    if(line.length)group.push(line);if(group.length)groups.push(group);
    for(const g of groups){
      if(g.length!==2)continue;
      const [a,b]=g,measure=words=>ctx.measureText(words.map(q=>q.word).join(' ')).width;
      while(a.length>2&&measure(a)>measure(b)*1.35){
        const next=[a.at(-1),...b];
        if(measure(next)>max||measure(next)>measure(a)*1.1)break;
        b.unshift(a.pop());
      }
    }
    if(groups.length>=2&&groups.at(-1).length===1&&groups.at(-1)[0].length===1){
      const last=groups.at(-1)[0],previous=groups.at(-2).at(-1);
      while(previous.length>2&&last.length<3&&ctx.measureText([previous.at(-1),...last].map(q=>q.word).join(' ')).width<max)last.unshift(previous.pop());
    }
    const lines=groups.filter(g=>g[0][0].start<=t+.06).pop()||groups[0];
    for(let i=0;i<lines.length;i++){
      const row=lines[i], full=row.map(a=>a.word).join(' ');
      let visible='';
      for(const a of row){
        if(t<a.start-.06)break;
        
        visible+=(visible?' ':'')+a.word;
      }
      const factor=Math.min(1,max/Math.max(1,ctx.measureText(full).width));
      const x=w*.5-(ctx.measureText(full).width-ctx.measureText(visible).width)*.5*factor;
      if(visible)docText(ctx,visible,x,h*(p.captionY??(w<h ? .75:.84))+(i-(lines.length-1)*.5)*size*1.21,size,0,'#fff',ctx.measureText(visible).width*factor);
    }
    ctx.restore();
  }
  function docCredits(ctx,source,w,h,k){
    ctx.save();ctx.font='600 '+Math.round(12*k)+'px Inter, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';
    ctx.lineWidth=3*k;ctx.lineJoin='round';ctx.strokeStyle='rgba(13,18,26,.56)';ctx.fillStyle='rgba(255,255,255,.92)';
    const msg=source==='archive'?'NASA GIBS  ·  Blue Marble / Landsat WELD  ·  Natural Earth':'Esri & contributors  ·  NASA GIBS  ·  Natural Earth';
    ctx.strokeText(msg,w*.96,h*.959,w*.9);ctx.fillText(msg,w*.96,h*.959,w*.9);ctx.restore();
  }

  // The studio globe renders the orbital opening from the same offline NASA texture.
  class OpeningGlobe extends WebGL3DGlobe {
    paintProceduralBase(){}
    updateDet(){}
    loadBase(){
      this.pending=[];
      for(let x=0;x<8;x++)for(let y=0;y<8;y++){
        const id=tileId('archive',3,x,y);
        const p=pullTile({id,source:'archive',z:3,x,y}).then(()=>{
          const tile=atlasCache.get(id);
          if(tile){this.baseCtx.drawImage(tile,x*256,y*256,256,256);this.baseDirty=true;this.loadedBaseTiles.add(id);}
        });
        this.pending.push(p);
      }
    }
  }
  let opener=null,globeUnavailable=false;
  function initDive(){
    if(!opener&&!globeUnavailable)try{
      opener=new OpeningGlobe(document.createElement('div'),'archive',docPose(state.project.scenes[0]));
      if(!opener.gl){globeUnavailable=true;opener=null;}
    }catch(e){globeUnavailable=true;opener=null;}
    return opener;
  }
  function introGlobe(ctx,cam,sc,t,w,h) {
    const f=clamp01(t/Math.max(.01,Math.min(sc.docFly??1.25,.78*sc.duration)));
    if(f>.73||sc.docFly===0)return;
    const world=initDive();
    if(!world||world.loadedBaseTiles.size<64||world.gl.isContextLost())return;
    const pan=easeGeo(f/.64);
    const strength=1-easeGeo((f-.47)/.26);
    const dx=(1-pan)*-17,dy=(1-pan)*-16;
    world.setCamera({...cam,zoom:lerp(Math.min(cam.zoom,2.9),cam.zoom,pan),lat:cam.lat+dy,lon:cam.lon+dx,pitch:0,bearing:0});
    ctx.save();ctx.globalAlpha=strength;ctx.drawImage(world.canvas,0,0,w,h);ctx.restore();
  }

  function renderFrame(ctx, W, H, projObj, playT, camOverride = null) {
    const info = getSceneAtTime(playT);
    const doc=projObj.look==='doc';
    const {scene:original, localTime:localT,duration:dur,index:sIdx}=info;
    const sc=doc?{...original,assets:(original.assets||[]).filter(a=>!['map_label','flagpole','flag_token','border_trace'].includes(a.type))}:original;
    const uiScale = projObj.aspect === '9:16' ? W / 720 : H / 720;
    const cam=camOverride||(doc?docCamera(projObj.scenes,sIdx,localT):computeCameraAtTime(projObj.scenes,sIdx,localT));
    if(doc)lastDocCamera=cam;else if(globeCtrl)globeCtrl.setCamera(cam);
    const {sx,sy,flash}=doc?{sx:0,sy:0,flash:0}:computeShake(sc,localT);
    const v=doc?viewport(cam,W,H):null;let source;






    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, H);
    ctx.translate(sx * uiScale, sy * uiScale);

    const proj = doc?v.project:(lat, lon) => globeCtrl ? globeCtrl.project(lat, lon, W, H) : { x: W * 0.5, y: H * 0.5, visible: false };
    const hasClampedProj = Boolean(!doc && globeCtrl && typeof globeCtrl.projectClamped === 'function');
    const projFill = (lat, lon) => hasClampedProj ? globeCtrl.projectClamped(lat, lon, W, H) : proj(lat, lon);
    if(doc){source=!camOverride&&enhanced(original)&&original.layout.unlocated?gsBackdrop(ctx,v,localT,uiScale):drawMap(ctx,v);docLayers(ctx,original,projObj,sIdx,localT,v,uiScale);if(!camOverride&&source!=="studio"&&sIdx===0&&sc.cameraMotion==='orbital_dive')introGlobe(ctx,cam,sc,localT,W,H);} else if (globeCtrl) {
      const gc = globeCtrl.getCanvas();
      if (gc && gc.width > 0 && gc.height > 0) ctx.drawImage(gc, 0, 0, W, H);
    }

    // Crisp subtle world borders on Pure WebGL 3D Globe
    if (!doc && globeCtrl && !globeCtrl.isMapLibre && worldRingsByIso.size > 0) {
      ctx.save();
      ctx.strokeStyle = projObj.mapTheme === 'geopolitik_dark' ? 'rgba(148,163,184,0.3)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(1, 1.1 * uiScale);
      ctx.beginPath();
      for (const [, rings] of worldRingsByIso) {
        for (const ring of rings) {
          let started = false, prevP = null;
          for (let i = 0; i < ring.length; i += 7) {
            const p = proj(ring[i][1], ring[i][0]);
            if (p.visible) {
              if (prevP && Math.hypot(p.x - prevP.x, p.y - prevP.y) > W * 0.35) started = false;
              started ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), started = true);
              prevP = p;
            } else { started = false; prevP = null; }
          }
        }
      }
      ctx.stroke(); ctx.restore();
    }

    const mAlpha = sIdx === 0 ? clamp01(localT / 0.45) : clamp01(localT / 0.28);

    // Real SVG Flag-Clipped Country Highlights (Horizon-arc safe + Primary-landmass flag fit + 3D terrain blend)
    if (!doc) {
    for (const hl of sc.highlights || []) {
      const iso = normalizeIso(hl.iso), rings = worldRingsByIso.get(iso);
      if (!rings?.length) continue;
      const ringDatas = [];
      for (const ring of rings) {
        if (ring.length < 3) continue;
        const pts = [];
        let visCount = 0;
        let rMinX = Infinity, rMinY = Infinity, rMaxX = -Infinity, rMaxY = -Infinity;
        for (let i = 0; i < ring.length; i++) {
          const curLL = ring[i];
          if (i > 0 && hasClampedProj) {
            const prevLL = ring[i - 1];
            const angStep = sphAngDeg(prevLL[1], prevLL[0], curLL[1], curLL[0]);
            // Subdivide long edges on huge countries (Russia/USA/Canada) so back-side horizon clamping follows Earth's circular rim
            if (angStep > 5.5) {
              const subs = Math.min(10, Math.ceil(angStep / 5));
              const vA = latLonToVec3(prevLL[1], prevLL[0]), vB = latLonToVec3(curLL[1], curLL[0]);
              for (let s = 1; s < subs; s++) {
                const f = s / subs;
                const mLL = vec3ToLatLon([lerp(vA[0], vB[0], f), lerp(vA[1], vB[1], f), lerp(vA[2], vB[2], f)]);
                const sp = projFill(mLL.lat, mLL.lon);
                if (hasClampedProj || sp.visible) pts.push(sp);
              }
            }
          }
          const p = projFill(curLL[1], curLL[0]);
          if (p.visible) {
            visCount++;
            if (p.x < rMinX) rMinX = p.x; if (p.y < rMinY) rMinY = p.y;
            if (p.x > rMaxX) rMaxX = p.x; if (p.y > rMaxY) rMaxY = p.y;
          }
          if (hasClampedProj || p.visible) pts.push(p);
        }
        if (visCount >= 2 && pts.length >= 3 && Number.isFinite(rMinX)) {
          // Guard against antipodal chord jumps across screen center when both vertices are clamped behind globe
          let hasInteriorSlash = false;
          if (!hasClampedProj) {
            hasInteriorSlash = false;
          } else {
            for (let k = 1; k < pts.length; k++) {
              if (!pts[k].visible && !pts[k - 1].visible && Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y) > Math.min(W, H) * 0.48) {
                hasInteriorSlash = true; break;
              }
            }
          }
          const cleanPts = hasInteriorSlash ? pts.filter((p) => p.visible) : pts;
          if (cleanPts.length >= 3) {
            const area = Math.max(1, (rMaxX - rMinX) * (rMaxY - rMinY));
            ringDatas.push({ pts: cleanPts, rawPts: pts, rMinX, rMinY, rMaxX, rMaxY, area, cx: (rMinX + rMaxX) * 0.5, cy: (rMinY + rMaxY) * 0.5 });
          }
        }
      }
      if (!ringDatas.length) continue;
      ringDatas.sort((a, b) => b.area - a.area);
      const mainR = ringDatas[0];
      let minX = mainR.rMinX, minY = mainR.rMinY, maxX = mainR.rMaxX, maxY = mainR.rMaxY;
      // Group nearby archipelago islands (Indonesia, Japan, UK, Philippines) while ignoring distant overseas territories across oceans
      for (let i = 1; i < ringDatas.length; i++) {
        const rd = ringDatas[i];
        if (Math.hypot(rd.cx - mainR.cx, rd.cy - mainR.cy) < Math.max(W, H) * 0.42) {
          if (rd.rMinX < minX) minX = rd.rMinX; if (rd.rMinY < minY) minY = rd.rMinY;
          if (rd.rMaxX > maxX) maxX = rd.rMaxX; if (rd.rMaxY > maxY) maxY = rd.rMaxY;
        }
      }
      if (maxX - minX < 3 || maxY - minY < 3) continue;
      const cMinX = Math.max(-W * 0.25, minX), cMaxX = Math.min(W * 1.25, maxX);
      const cMinY = Math.max(-H * 0.25, minY), cMaxY = Math.min(H * 1.25, maxY);
      ctx.save(); ctx.beginPath();
      for (const rd of ringDatas) {
        const pr = rd.pts;
        ctx.moveTo(pr[0].x, pr[0].y);
        for (let k = 1; k < pr.length; k++) ctx.lineTo(pr[k].x, pr[k].y);
        ctx.closePath();
      }
      const op = (hl.opacity ?? (hl.flagFill ? 0.68 : 0.54)) * mAlpha;
      if (hl.flagFill) {
        const fb = getFlagBitmap(iso);
        if (fb) {
          ctx.save(); ctx.clip();
          const bw = Math.max(10, cMaxX - cMinX), bh = Math.max(10, cMaxY - cMinY), fa = fb.width / fb.height;
          let dw = bw, dh = bw / fa; if (dh < bh) { dh = bh; dw = bh * fa; }
          const fx = cMinX + (bw - dw) * 0.5, fy = cMinY + (bh - dh) * 0.5;
          // Two-pass blend preserves 3D satellite relief & spherical shading underneath the flag
          ctx.globalAlpha = op * 0.72;
          ctx.drawImage(fb, fx, fy, dw, dh);
          ctx.globalCompositeOperation = 'soft-light';
          ctx.globalAlpha = op * 0.38;
          ctx.drawImage(fb, fx, fy, dw, dh);
          ctx.restore();
        } else { ctx.globalAlpha = op * 0.72; ctx.fillStyle = hl.color || '#dc2626'; ctx.fill(); }
      } else { ctx.globalAlpha = op; ctx.fillStyle = hl.color || '#10b981'; ctx.fill(); }
      // Stroke only visible border segments (never draw artificial border chords along the globe horizon)
      ctx.beginPath();
      for (const rd of ringDatas) {
        const pr = rd.rawPts;
        let drawing = false;
        for (let k = 0; k < pr.length; k++) {
          const p = pr[k];
          if (p.visible) {
            if (!drawing) { ctx.moveTo(p.x, p.y); drawing = true; }
            else ctx.lineTo(p.x, p.y);
          } else {
            drawing = false;
          }
        }
        if (drawing && pr[0].visible) ctx.lineTo(pr[0].x, pr[0].y);
      }
      ctx.globalAlpha = 0.94 * mAlpha;
      ctx.strokeStyle = hl.borderColor || (hl.flagFill ? '#f8fafc' : '#ffffff');
      ctx.shadowColor = hl.color || '#dc2626';
      ctx.shadowBlur = 8 * uiScale;
      ctx.lineWidth = Math.max(1.8, 2.2 * uiScale); ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    }
    }

    // Pass 0: Daratan tenggelam (land_flood) — daratan utuh, lalu air menutupinya.
    for (const a of sc.assets || []) {
      if (a.type !== 'land_flood' || !a.polygon || a.polygon.length < 3) continue;
      const el = localT - resolveAssetDelay(sc, a);
      const floodDur = Math.max(2.5, a.duration || (sc.duration || 6) - 0.7);
      const prog = el < 0 ? 0 : easeInOutCubic(clamp01(el / floodDur));
      const reveal = prog > 0.82 ? 1 - ((prog - 0.82) / 0.18) * 0.94 : 1; // akhir: overlay memudar, pulau masa kini muncul
      const pts = [];
      for (const [la, lo] of a.polygon) { const p = proj(la, lo); if (p.visible) pts.push(p); }
      if (pts.length < 3) continue;
      const traceLand = () => {
        ctx.beginPath();
        pts.forEach((pt, i) => { i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); });
        ctx.closePath();
      };
      ctx.save();
      // 1) Daratan purba utuh menutupi laut dangkal masa kini.
      traceLand();
      const lg = ctx.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, '#7a9a4e'); lg.addColorStop(0.55, '#5d8a45'); lg.addColorStop(1, '#8a7a45');
      ctx.globalAlpha = 0.90 * reveal * mAlpha; ctx.fillStyle = lg; ctx.fill();
      ctx.globalAlpha = 0.95 * mAlpha; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.6 * uiScale;
      ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 14 * uiScale; ctx.stroke(); ctx.shadowBlur = 0;
      if (a.label) {
        const lp = proj(a.labelLat ?? a.polygon[0][0], a.labelLon ?? a.polygon[0][1]);
        if (lp.visible) {
          ctx.font = `900 ${Math.round(21 * uiScale)}px Montserrat,sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 6 * uiScale; ctx.strokeStyle = '#090d16';
          ctx.globalAlpha = (1 - prog * 0.55) * mAlpha;
          ctx.strokeText(String(a.label).toUpperCase(), lp.x, lp.y);
          ctx.fillStyle = '#fef9c3'; ctx.fillText(String(a.label).toUpperCase(), lp.x, lp.y);
        }
      }
      // 2) Air naik dari laut-laut di sekitarnya, menelan daratan rendah.
      if (prog > 0.01) {
        ctx.save(); traceLand(); ctx.clip();
        for (const sea of (a.seas || [])) {
          const c = proj(sea[0], sea[1]); if (!c.visible) continue;
          const maxR = (sea[2] || 420) * uiScale;
          const r = maxR * prog;
          const wg = ctx.createRadialGradient(c.x, c.y, r * 0.1, c.x, c.y, Math.max(r, 1));
          wg.addColorStop(0, 'rgba(2,62,112,0.97)');
          wg.addColorStop(0.78, 'rgba(3,105,161,0.95)');
          wg.addColorStop(0.96, 'rgba(56,189,248,0.90)');
          wg.addColorStop(1, 'rgba(186,230,253,0.0)');
          ctx.globalAlpha = reveal * mAlpha; ctx.fillStyle = wg;
          ctx.beginPath();
          for (let k = 0; k <= 42; k++) {
            const ang = (k / 42) * Math.PI * 2;
            const wob = 1 + 0.055 * Math.sin(ang * 5 + playT * 1.7 + sea[0]) + 0.035 * Math.sin(ang * 9 - playT * 2.3);
            const x = c.x + Math.cos(ang) * r * wob, y = c.y + Math.sin(ang) * r * 0.82 * wob;
            k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.closePath(); ctx.fill();
          // Garis buih di tepi air yang sedang naik.
          ctx.globalAlpha = 0.85 * mAlpha; ctx.strokeStyle = 'rgba(224,242,254,0.9)';
          ctx.lineWidth = 3 * uiScale; ctx.setLineDash([10 * uiScale, 7 * uiScale]);
          ctx.lineDashOffset = -playT * 26 * uiScale; ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
      }
      // 3) Penghitung kenaikan permukaan laut.
      if (prog > 0.03) {
        const meters = Math.round((a.riseMeters || 120) * prog);
        ctx.font = `900 ${Math.round(19 * uiScale)}px Montserrat,sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 6 * uiScale; ctx.strokeStyle = '#082f49'; ctx.globalAlpha = mAlpha;
        const tx = W * 0.5, ty = H * 0.30;
        ctx.strokeText(`PERMUKAAN LAUT +${meters} M`, tx, ty);
        ctx.fillStyle = '#bae6fd'; ctx.fillText(`PERMUKAAN LAUT +${meters} M`, tx, ty);
      }
      ctx.restore();
    }

    // Pass 1: Subregion fills
    for (const a of sc.assets || []) {
      if (a.type !== 'subregion_fill') continue;
      const el = localT - resolveAssetDelay(sc, a);
      if (el < 0 || !a.polygon || a.polygon.length < 3) continue;
      const prog = easeOutCubic(Math.min(1, el / (a.duration || 1.1))), pts = [];
      let cx = 0, cy = 0;
      for (const [la, lo] of a.polygon) { const p = proj(la, lo); if (p.visible) { pts.push(p); cx += p.x; cy += p.y; } }
      if (pts.length < 3) continue;
      cx /= pts.length; cy /= pts.length;
      ctx.save(); ctx.beginPath();
      pts.forEach((pt, idx) => { const x = lerp(cx, pt.x, prog), y = lerp(cy, pt.y, prog); idx ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.closePath();
      ctx.globalAlpha = (a.opacity ?? 0.56) * prog * mAlpha; ctx.fillStyle = a.color || '#10b981'; ctx.fill();
      if (a.hatch) {
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 2.2 * uiScale;
        const step = 12 * uiScale;
        for (let hx = -H; hx < W + H; hx += step) { ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx + H, H); ctx.stroke(); }
        ctx.restore();
      }
      ctx.globalAlpha = 0.95 * prog * mAlpha; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4 * uiScale;
      ctx.shadowColor = a.color || '#10b981'; ctx.shadowBlur = 12 * uiScale; ctx.stroke();
      if (a.label && prog > 0.45) {
        let lx = cx, ly = cy;
        if (typeof a.labelLat === 'number' && typeof a.labelLon === 'number') {
          const lp = proj(a.labelLat, a.labelLon);
          if (lp.visible) { lx = lp.x; ly = lp.y; }
        }
        ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 10 * uiScale;
        ctx.font = `900 ${Math.round(18 * uiScale)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 5 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(String(a.label).toUpperCase(), lx, ly);
        ctx.fillStyle = '#fff'; ctx.fillText(String(a.label).toUpperCase(), lx, ly);
      }
      ctx.restore();
    }

    // Pass 2: Borders, Glowing Pipelines, Tapered Arrows, Geodesic Range Rings (60fps continuous tip interpolation)
    const placedMapAnchors = [];
    const minSafeY = (projObj.showTopHud ? 84 : 36) * uiScale;
    const maxSafeY = projObj.showCaptions ? H * (projObj.aspect === '9:16' ? 0.74 : 0.81) : H - 44 * uiScale;
    function resolveMapAnchorSlot(px, py, radiusPx = 78 * uiScale, allowDisplace = true) {
      let rx = px, ry = py;
      if (allowDisplace) {
        const padX = 56 * uiScale;
        rx = Math.max(padX, Math.min(W - padX, px));
        ry = Math.max(minSafeY, Math.min(maxSafeY, py));
        for (let step = 0; step < 18; step++) {
          const hit = placedMapAnchors.some((o) => Math.hypot(rx - o.x, ry - o.y) < (radiusPx + o.r) * 0.76);
          if (!hit) break;
          const ring = Math.floor(step / 6) + 1;
          const ang = (step * 1.047) + 0.35;
          rx = Math.max(padX, Math.min(W - padX, px + Math.cos(ang) * radiusPx * 1.08 * ring));
          ry = Math.max(minSafeY, Math.min(maxSafeY, py + Math.sin(ang) * radiusPx * 0.92 * ring));
        }
      }
      placedMapAnchors.push({ x: rx, y: ry, r: radiusPx });
      return { x: rx, y: ry, moved: Math.hypot(rx - px, ry - py) > 10 * uiScale };
    }
    function drawAnchorPinLeader(ox, oy, rx, ry, col = '#facc15') {
      ctx.save();
      ctx.globalAlpha = 0.82 * mAlpha;
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.6 * uiScale;
      ctx.setLineDash([4 * uiScale, 3 * uiScale]);
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * uiScale;
      ctx.beginPath(); ctx.arc(ox, oy, 4 * uiScale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    for (const a of sc.assets || []) {
      const el = localT - resolveAssetDelay(sc, a); if (el < 0) continue;
      if (a.type === 'border_trace' && a.path?.length >= 2) {
        const prog = easeInOutCubic(Math.min(1, el / (a.duration || 1.8))); if (prog <= 0.01) continue;
        const segs = Math.max(6, Math.ceil(64 * prog));
        const tr = () => {
          ctx.beginPath(); let st = false;
          for (let i = 0; i <= segs; i++) {
            const g = sampleGeoPath(a.path, (i / segs) * prog), p = proj(g.lat, g.lon);
            if (p.visible) { st ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), st = true); } else st = false;
          }
        };
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#090d16'; ctx.lineWidth = 9 * uiScale; tr(); ctx.stroke();
        ctx.strokeStyle = a.color || '#facc15'; ctx.lineWidth = 5 * uiScale; ctx.setLineDash([14 * uiScale, 12 * uiScale]);
        ctx.lineDashOffset = -playT * 34 * uiScale; tr(); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      } else if (a.type === 'glowing_pipeline' && a.path?.length >= 2) {
        const prog = resolvePathProgress(sc, a, a.path, localT); if (prog <= 0.01) continue;
        const segs = Math.max(8, Math.ceil(72 * prog));
        const tr = () => {
          ctx.beginPath(); let st = false;
          for (let i = 0; i <= segs; i++) {
            const g = sampleGeoPath(a.path, (i / segs) * prog), p = proj(g.lat, g.lon);
            if (p.visible) { st ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), st = true); } else st = false;
          }
        };
        const col = a.color || '#fbbf24';
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = col; ctx.shadowColor = '#fef08a'; ctx.shadowBlur = 24 * uiScale; ctx.lineWidth = 11 * uiScale; ctx.globalAlpha = 0.55 * mAlpha; tr(); ctx.stroke();
        ctx.shadowBlur = 12 * uiScale; ctx.lineWidth = 6 * uiScale; ctx.globalAlpha = 0.96 * mAlpha; tr(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6 * uiScale; tr(); ctx.stroke();
        for (let pi = 0; pi < 4; pi++) {
          const g = sampleGeoPath(a.path, ((playT * 0.45 + pi * 0.25) % 1) * prog), pt = proj(g.lat, g.lon);
          if (pt.visible) { ctx.fillStyle = '#fff'; ctx.shadowColor = col; ctx.shadowBlur = 12 * uiScale; ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5 * uiScale, 0, Math.PI * 2); ctx.fill(); }
        }
        if (a.label && prog > 0.5) {
          const mg = sampleGeoPath(a.path, 0.5), mp = proj(mg.lat, mg.lon);
          if (mp.visible) {
            ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8 * uiScale;
            ctx.font = `800 ${Math.round(13 * uiScale)}px Montserrat,sans-serif`; ctx.textAlign = 'center';
            ctx.lineWidth = 4 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(String(a.label).toUpperCase(), mp.x, mp.y - 16 * uiScale);
            ctx.fillStyle = '#fef08a'; ctx.fillText(String(a.label).toUpperCase(), mp.x, mp.y - 16 * uiScale);
          }
        }
        ctx.restore();
      } else if (a.type === 'tapered_arrow' && a.path?.length >= 2) {
        const prog = resolvePathProgress(sc, a, a.path, localT); if (prog <= 0.025) continue;
        const segs = Math.max(8, Math.ceil(48 * prog)), sp = [];
        for (let i = 0; i <= segs; i++) { const g = sampleGeoPath(a.path, (i / segs) * prog), p = proj(g.lat, g.lon); if (p.visible) sp.push(p); }
        if (sp.length < 3) continue;
        const L = [], R = [], bc = sp.length - 1;
        for (let i = 0; i < bc; i++) {
          const c = sp[i], nx0 = sp[Math.min(sp.length - 1, i + 1)], pv = sp[Math.max(0, i - 1)];
          const tx = nx0.x - pv.x, ty = nx0.y - pv.y, ln = Math.hypot(tx, ty) || 1, nx = -ty / ln, ny = tx / ln;
          const hw = lerp(3.2, 11.5, i / Math.max(1, bc - 1)) * uiScale;
          L.push({ x: c.x + nx * hw, y: c.y + ny * hw }); R.push({ x: c.x - nx * hw, y: c.y - ny * hw });
        }
        const tip = sp[sp.length - 1], pre = sp[Math.max(0, sp.length - 3)], ang = Math.atan2(tip.y - pre.y, tip.x - pre.x);
        const gr = ctx.createLinearGradient(sp[0].x, sp[0].y, tip.x, tip.y);
        gr.addColorStop(0, a.color || '#ea580c'); gr.addColorStop(1, a.secondaryColor || '#facc15');
        ctx.save(); ctx.globalAlpha = 0.94 * mAlpha; ctx.shadowColor = 'rgba(0,0,0,0.72)'; ctx.shadowBlur = 14 * uiScale;
        ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y); L.forEach((p) => ctx.lineTo(p.x, p.y));
        for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
        ctx.closePath();
        ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 2.2 * uiScale; ctx.strokeStyle = '#090d16'; ctx.stroke();
        ctx.translate(tip.x, tip.y); ctx.rotate(ang); const hl = 26 * uiScale, hw = 22 * uiScale;
        ctx.beginPath(); ctx.moveTo(hl * 0.55, 0); ctx.lineTo(-hl * 0.55, -hw); ctx.lineTo(-hl * 0.25, 0); ctx.lineTo(-hl * 0.55, hw); ctx.closePath();
        ctx.fillStyle = a.secondaryColor || '#facc15'; ctx.fill(); ctx.stroke();
        if (a.style === 'blocked') {
          ctx.rotate(-ang); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5 * uiScale; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-14 * uiScale, -14 * uiScale); ctx.lineTo(14 * uiScale, 14 * uiScale);
          ctx.moveTo(14 * uiScale, -14 * uiScale); ctx.lineTo(-14 * uiScale, 14 * uiScale); ctx.stroke();
        }
        ctx.restore();
      } else if (a.type === 'range_ring' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const ex = easeOutQuart(Math.min(1, el / (a.duration || 1.35))), rKm = Math.max(30, (a.radiusKm || 1500) * ex);
        const pts = geodesicCircle(a.lat, a.lon, rKm, 96).map(([la, lo]) => proj(la, lo)).filter((p) => p.visible);
        if (pts.length < 8) continue;
        const col = a.color || '#ec4899', ctr = proj(a.lat, a.lon);
        ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
        ctx.fillStyle = col; ctx.globalAlpha = 0.16 * mAlpha; ctx.fill();
        ctx.globalAlpha = 0.96 * mAlpha; ctx.strokeStyle = col; ctx.lineWidth = 4.2 * uiScale; ctx.shadowColor = col; ctx.shadowBlur = 20 * uiScale; ctx.stroke();
        ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4 * uiScale; ctx.globalAlpha = 0.72 * mAlpha; ctx.stroke();
        const pulse = (playT * 0.75) % 1;
        const ip = geodesicCircle(a.lat, a.lon, rKm * pulse, 64).map(([la, lo]) => proj(la, lo)).filter((p) => p.visible);
        if (ip.length >= 4) { ctx.beginPath(); ip.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.strokeStyle = col; ctx.lineWidth = 2.2 * uiScale; ctx.globalAlpha = (1 - pulse) * 0.65 * mAlpha; ctx.stroke(); }
        if (ctr.visible) {
          resolveMapAnchorSlot(ctr.x, ctr.y, 58 * uiScale, false);
          resolveMapAnchorSlot(ctr.x, ctr.y - 44 * uiScale, 58 * uiScale, false);
          resolveMapAnchorSlot(ctr.x, ctr.y + 44 * uiScale, 58 * uiScale, false);
          ctx.globalAlpha = mAlpha; ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 3 * uiScale; ctx.beginPath(); ctx.arc(ctr.x, ctr.y, 6 * uiScale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14 * uiScale;
          if (a.title) { ctx.font = `900 ${Math.round(20 * uiScale)}px Montserrat,sans-serif`; ctx.lineWidth = 6 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(a.title, ctr.x, ctr.y - 44 * uiScale); ctx.fillStyle = '#fff'; ctx.fillText(a.title, ctr.x, ctr.y - 44 * uiScale); }
          const dt = a.distanceLabel || `${Math.round(rKm).toLocaleString('id-ID')} KM`;
          ctx.font = `900 ${Math.round(28 * uiScale)}px Montserrat,sans-serif`; ctx.lineWidth = 7 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(dt, ctr.x, ctr.y + 44 * uiScale); ctx.fillStyle = '#fef08a'; ctx.fillText(dt, ctr.x, ctr.y + 44 * uiScale);
        }
        ctx.restore();
      }
    }

    // Pass 3: Moving Units, Pictograms, Population Clusters, Flags, Explosions, Map Labels
    for (const a of sc.assets || []) {
      const d = resolveAssetDelay(sc, a), el = localT - d; if (el < 0) continue;
      if (a.type === 'unit_move' && a.path?.length >= 2) {
        const effDur = getEffectiveMoveDuration(sc, a, d);
        const prog = resolvePathProgress(sc, a, a.path, localT);
        const isM = MISSILE_UNITS.has(a.unit);
        const isAir = isM || ['fighter_jet', 'stealth_bomber', 'attack_drone', 'drone_swarm', 'awacs_plane', 'transport_plane', 'helicopter'].includes(a.unit);
        const isSub = a.unit === 'nuclear_sub';
        const isSea = SEA_UNITS.has(a.unit);
        const swl = (f, useClamp = false) => {
          const g = sampleGeoPath(a.path, f);
          const p = useClamp ? projFill(g.lat, g.lon) : proj(g.lat, g.lon);
          const lf = isM ? Math.sin(f * Math.PI) * 86 * uiScale : (isAir ? Math.sin(f * Math.PI) * 26 * uiScale : 0);
          return { x: p.x, y: p.y - lf, gx: p.x, gy: p.y, visible: p.visible, lift: lf };
        };
        // Exact synchronized missile impact explosion (zero mid-air freeze!)
        if (isM && a.explodeOnImpact !== false && el >= effDur) {
          const ie = el - effDur, dstG = sampleGeoPath(a.path, 1), dstP = proj(dstG.lat, dstG.lon);
          if (dstP.visible && ie <= 2.6) drawExplosion(ctx, dstP.x, dstP.y, ie, 1.18 * uiScale, (a.id || 'm').length * 31);
          continue;
        }
        const cur = swl(prog, false);
        if (!cur.visible) continue;
        // Horizon-safe tangent heading (never feeds (-9999,-9999) into Math.atan2!)
        const prevC = swl(Math.max(0, prog - 0.016), true), nextC = swl(Math.min(1, prog + 0.016), true);
        const ang = Math.atan2(nextC.y - prevC.y, nextC.x - prevC.x);
        // Subtle ground-track shadow + launch/target surface anchors for elevated air/missile arcs
        if (isAir) {
          ctx.save();
          ctx.globalAlpha = 0.34 * mAlpha;
          ctx.strokeStyle = isM ? '#f97316' : '#94a3b8';
          ctx.lineWidth = 2 * uiScale;
          ctx.setLineDash([5 * uiScale, 5 * uiScale]);
          ctx.beginPath();
          let gst = false;
          const gSteps = Math.max(4, Math.ceil(28 * prog));
          for (let gi = 0; gi <= gSteps; gi++) {
            const gg = sampleGeoPath(a.path, (gi / gSteps) * prog), gp = proj(gg.lat, gg.lon);
            if (gp.visible) { gst ? ctx.lineTo(gp.x, gp.y) : (ctx.moveTo(gp.x, gp.y), gst = true); } else gst = false;
          }
          ctx.stroke();
          ctx.setLineDash([]);
          if (cur.lift > 3 * uiScale) {
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath(); ctx.ellipse(cur.gx, cur.gy, 12 * uiScale, 5 * uiScale, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (isM) {
          ctx.save(); ctx.globalAlpha = mAlpha;
          const trailSteps = Math.max(4, Math.ceil(38 * prog));
          for (let i = 1; i <= trailSteps; i++) {
            const f = (i / trailSteps) * prog, tp = swl(f); if (!tp.visible) continue;
            const age = prog - f;
            ctx.fillStyle = `rgba(241,245,249,${clamp01(1 - age * 1.45) * 0.72})`;
            ctx.beginPath(); ctx.arc(tp.x + (detHash(i * 3.7) - 0.5) * 6 * uiScale, tp.y + (detHash(i * 5.3) - 0.5) * 6 * uiScale, (4.5 + age * 24 + detHash(i * 9.1) * 4) * uiScale, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (isSea && prog > 0.01) {
          ctx.save(); ctx.globalAlpha = mAlpha;
          for (let w = 1; w <= 12; w++) {
            const wp = swl(Math.max(0, prog - w * 0.012)); if (!wp.visible) continue;
            ctx.fillStyle = isSub ? `rgba(56,189,248,${(1 - w / 12) * 0.42})` : `rgba(224,242,254,${(1 - w / 12) * 0.45})`;
            ctx.beginPath(); ctx.arc(wp.x, wp.y, (4 + w * 1.5) * uiScale, 0, Math.PI * 2); ctx.fill();
          }
          if (isSub) {
            const gl = ctx.createRadialGradient(cur.x, cur.y, 4 * uiScale, cur.x, cur.y, 44 * uiScale);
            gl.addColorStop(0, 'rgba(34,211,238,0.52)'); gl.addColorStop(1, 'rgba(34,211,238,0)');
            ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cur.x, cur.y, 44 * uiScale, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        const bmp = getUnitBmp(a.unit), sz = (a.unit === 'aircraft_carrier' ? 118 : isSub ? 96 : isM ? 82 : 94) * (a.scale || 1) * uiScale, pop = springPop(el / 0.3);
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.translate(cur.x, cur.y); ctx.rotate(ang + Math.PI * 0.5); ctx.scale(pop, pop);
        if (isM) {
          const fl = (22 + Math.sin(playT * 52) * 8) * uiScale, fg = ctx.createLinearGradient(0, sz * 0.42, 0, sz * 0.42 + fl);
          fg.addColorStop(0, '#fff'); fg.addColorStop(0.35, '#facc15'); fg.addColorStop(0.75, '#f97316'); fg.addColorStop(1, 'rgba(220,38,38,0)');
          ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-7 * uiScale, sz * 0.4); ctx.lineTo(0, sz * 0.4 + fl); ctx.lineTo(7 * uiScale, sz * 0.4); ctx.closePath(); ctx.fill();
        }
        if (bmp) { ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 12 * uiScale; ctx.drawImage(bmp, -sz * 0.5, -sz * 0.5, sz, sz); }
        ctx.restore();
        if (a.flagIso) {
          const fb = getFlagBitmap(a.flagIso), infoC = COUNTRY_BY_ISO[normalizeIso(a.flagIso)];
          const r = 13 * uiScale, fx = cur.x + 28 * uiScale, fy = cur.y - 24 * uiScale;
          ctx.save(); ctx.globalAlpha = mAlpha; ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2);
          if (fb) { ctx.save(); ctx.clip(); ctx.drawImage(fb, fx - r * 1.35, fy - r, r * 2.7, r * 2); ctx.restore(); }
          else { ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(10 * uiScale)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((infoC?.alpha2 || '??').toUpperCase(), fx, fy + 0.5); }
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 * uiScale; ctx.stroke(); ctx.restore();
        }
      } else if (a.type === 'pictogram' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon); if (!p.visible) continue;
        const pop = springPop(el / 0.36), bob = Math.sin(playT * 2.4 + a.lon) * 3.0 * uiScale, effScale = Math.max(0.75, Math.min(1.9, Number(a.scale) || 1)), sz = 112 * effScale * uiScale, bmp = getPicBmp(a.icon);
        const ic = String(a.icon || '');
        const accent = /missile|nuclear|warhead|jet|carrier|sub|warship|tank|radar|soldier|drone|base|air_defense|sanction|skull|warning|protest|gps_jamming|cannon|cavalry|fortress|crossed_swords/.test(ic) ? '#ef4444'
          : /oil|gas|coal|timber|gold|wheat|power|factory|volcano|refugee|crown|opec|spice|scroll|compass|treasure|hindu/.test(ic) ? '#f59e0b'
          : /money|bank|trade|lithium|palm|islam|mosque|peace|handshake/.test(ic) ? '#10b981'
          : '#38bdf8';
        const slot = resolveMapAnchorSlot(p.x, p.y, Math.max(88 * uiScale, sz * 0.92));
        if (slot.moved) drawAnchorPinLeader(p.x, p.y, slot.x, slot.y, accent);
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.translate(slot.x, slot.y); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(0,0,0,0.52)'; ctx.beginPath(); ctx.ellipse(0, sz * 0.44, sz * 0.34, sz * 0.11, 0, 0, Math.PI * 2); ctx.fill();
        const pt = (playT * 0.75) % 1;
        ctx.save(); ctx.globalAlpha = (1 - pt) * 0.52 * mAlpha; ctx.strokeStyle = accent; ctx.lineWidth = 2 * uiScale;
        ctx.beginPath(); ctx.ellipse(0, sz * 0.44, sz * (0.28 + pt * 0.32), sz * (0.09 + pt * 0.11), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        if (bmp) {
          ctx.save();
          ctx.translate(0, bob - sz * 0.04);
          ctx.shadowColor = 'rgba(0,0,0,0.88)'; ctx.shadowBlur = 14 * uiScale; ctx.shadowOffsetY = 5 * uiScale;
          ctx.drawImage(bmp, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        }
        const pl = String(a.label || '').trim();
        if (pl && pl.toLowerCase() !== 'undefined') {
          ctx.font = `800 ${Math.round(13 * uiScale)}px Montserrat,sans-serif`;
          const t = pl.toUpperCase(), pw = ctx.measureText(t).width + 18 * uiScale, ph = 24 * uiScale, ly = sz * 0.48;
          ctx.fillStyle = 'rgba(9,13,22,0.92)'; ctx.strokeStyle = accent; ctx.lineWidth = 1.6 * uiScale;
          roundRectPath(ctx, -pw * 0.5, ly, pw, ph, 12 * uiScale); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 0, ly + ph * 0.5 + 0.5);
        }
        ctx.restore();
      } else if (a.type === 'population_cluster' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon); if (!p.visible) continue;
        const cnt = Math.max(1, Math.min(16, Math.round(a.count || 1))), cols = cnt <= 2 ? cnt : cnt <= 6 ? 3 : 4, rows = Math.ceil(cnt / cols);
        const spX = (a.spreadPx ?? 22) * uiScale, spY = spX * 1.18, s = (cnt === 1 ? 1.2 : 0.95) * uiScale;
        const glowCol = a.color || '#38bdf8';
        const slot = resolveMapAnchorSlot(p.x, p.y, 72 * uiScale);
        if (slot.moved) drawAnchorPinLeader(p.x, p.y, slot.x, slot.y, glowCol);
        ctx.save(); ctx.globalAlpha = mAlpha;
        const hr = Math.max(cols * spX, rows * spY) * 0.72 + 18 * uiScale;
        const hg = ctx.createRadialGradient(slot.x, slot.y, 4 * uiScale, slot.x, slot.y, hr);
        hg.addColorStop(0, 'rgba(56,189,248,0.28)'); hg.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(slot.x, slot.y, hr, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < cnt; i++) {
          const ie = el - i * 0.055; if (ie < 0) continue;
          const pop = springPop(ie / 0.28), col = i % cols, row = Math.floor(i / cols), rc = row === rows - 1 ? cnt - row * cols : cols;
          ctx.save(); ctx.translate(slot.x + (col - (rc - 1) * 0.5) * spX, slot.y + (row - (rows - 1) * 0.5) * spY); ctx.scale(pop, pop);
          ctx.shadowColor = glowCol; ctx.shadowBlur = 10 * uiScale;
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath(); ctx.arc(0, -9 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-6.2 * s, 10 * s); ctx.quadraticCurveTo(-6.2 * s, -2.5 * s, 0, -2.5 * s); ctx.quadraticCurveTo(6.2 * s, -2.5 * s, 6.2 * s, 10 * s); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        if (a.label && el > 0.25) {
          const ly = slot.y + rows * spY * 0.5 + 18 * uiScale;
          const txt = String(a.label).toUpperCase();
          ctx.font = `900 ${Math.round(13.5 * uiScale)}px Montserrat,sans-serif`;
          const pw = ctx.measureText(txt).width + 20 * uiScale, ph = 24 * uiScale;
          ctx.fillStyle = 'rgba(9,13,22,0.88)'; ctx.strokeStyle = glowCol; ctx.lineWidth = 1.5 * uiScale;
          roundRectPath(ctx, slot.x - pw * 0.5, ly - ph * 0.5, pw, ph, 12 * uiScale); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, slot.x, ly + 0.5);
        }
        ctx.restore();
      } else if (a.type === 'flagpole' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon); if (!p.visible) continue;
        const slot = resolveMapAnchorSlot(p.x, p.y, 54 * uiScale);
        if (slot.moved) drawAnchorPinLeader(p.x, p.y, slot.x, slot.y, '#facc15');
        const pop = springPop(el / 0.36), s = (a.scale || 1) * uiScale, pH = 68 * pop * s, fW = 50 * s, fH = 34 * s;
        const fb = getFlagBitmap(a.iso), infoC = COUNTRY_BY_ISO[normalizeIso(a.iso)];
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.translate(slot.x, slot.y);
        ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(16 * s, 2 * s, 24 * pop * s, 5 * pop * s, -0.25, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.2 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -pH); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -pH, 4 * s, 0, Math.PI * 2); ctx.fill();
        if (pop > 0.25) {
          const ty = -pH + 3 * s;
          if (fb) {
            const sl = 8, swS = fb.width / sl, swD = fW / sl;
            for (let i = 0; i < sl; i++) {
              const f = i / sl;
              ctx.drawImage(fb, i * swS, 0, swS + 0.5, fb.height, 2 * s + i * swD, ty + Math.sin(playT * 6.5 - f * 3.6 + a.lon) * 4.5 * f * s, swD + 0.8, fH);
            }
          } else {
            ctx.fillStyle = '#dc2626';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6 * s;
            roundRectPath(ctx, 2 * s, ty, fW, fH, 4 * s);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = `900 ${Math.round(13 * s)}px Montserrat,sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText((infoC?.alpha2 || '??').toUpperCase(), 2 * s + fW * 0.5, ty + fH * 0.5 + 0.5);
          }
        }
        ctx.restore();
      } else if (a.type === 'flag_token' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon); if (!p.visible) continue;
        const slot = resolveMapAnchorSlot(p.x, p.y, 44 * uiScale);
        if (slot.moved) drawAnchorPinLeader(p.x, p.y, slot.x, slot.y, a.ringColor || '#ffffff');
        const pop = springPop(el / 0.34), r = 20 * (a.scale || 1) * uiScale, fb = getFlagBitmap(a.iso), infoC = COUNTRY_BY_ISO[normalizeIso(a.iso)];
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.translate(slot.x, slot.y); ctx.scale(pop, pop);
        ctx.shadowColor = 'rgba(0,0,0,0.78)'; ctx.shadowBlur = 12 * uiScale; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#0f172a'; ctx.fill();
        if (fb) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 2 * uiScale, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(fb, -r * 1.35, -r, r * 2.7, r * 2); ctx.restore(); }
        else { ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((infoC?.alpha2 || '??').toUpperCase(), 0, 0.5); }
        ctx.shadowBlur = 0; ctx.strokeStyle = a.ringColor || '#fff'; ctx.lineWidth = 3 * uiScale; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      } else if (a.type === 'ship_jam' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon);
        if (p.visible) {
          const count = Math.max(4, Math.min(14, Math.round(Number(a.count) || 8)));
          const uBmp = getUnitBmp(a.unit || 'oil_tanker');
          const sc = (a.scale || 1) * uiScale;
          const pop = springPop(el / 0.4);
          ctx.save();
          // Pulsing red/amber congestion halo on water
          for (let r = 0; r < 2; r++) {
            const rp = ((playT * 0.7 + r * 0.5) % 1);
            ctx.beginPath();
            ctx.arc(p.x, p.y, (24 + rp * 48) * sc, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(239,68,68,${((1 - rp) * 0.55 * mAlpha).toFixed(3)})`;
            ctx.lineWidth = 2.2 * sc;
            ctx.stroke();
          }
          // Cluster of ships queued/stacked tightly in a realistic maritime jam
          for (let k = 0; k < count; k++) {
            const appear = clamp01((el - k * 0.06) / 0.28);
            if (appear <= 0) continue;
            const ring = k === 0 ? 0 : (k <= 5 ? 1 : 2);
            const idxInRing = ring === 1 ? k - 1 : Math.max(0, k - 6);
            const slots = ring === 1 ? 5 : 8;
            const ang = (idxInRing / slots) * Math.PI * 2 + ring * 0.42 + ((k * 13) % 7) * 0.06;
            const rad = ring === 0 ? 0 : (ring === 1 ? 38 : 68) * sc;
            const bx = p.x + Math.cos(ang) * rad + Math.sin(playT * 2.1 + k) * 1.6 * sc;
            const by = p.y + Math.sin(ang) * rad * 0.72 + Math.cos(playT * 1.8 + k * 1.3) * 1.4 * sc;
            const heading = ang + Math.PI * 0.5 + Math.sin(playT * 1.4 + k) * 0.14;
            const sz = (ring === 0 ? 52 : (ring === 1 ? 44 : 36)) * sc * springPop(appear);
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(heading);
            ctx.globalAlpha = mAlpha * appear;
            ctx.shadowColor = 'rgba(0,0,0,0.65)';
            ctx.shadowBlur = 7 * sc;
            if (uBmp && uBmp.complete && uBmp.naturalWidth) ctx.drawImage(uBmp, -sz * 0.5, -sz * 0.5, sz, sz);
            ctx.restore();
          }
          if (a.label) {
            const lbl = String(a.label).toUpperCase().slice(0, 26);
            ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`;
            const lw = ctx.measureText(lbl).width + 20 * uiScale, lh = 24 * uiScale;
            const ly = p.y + 78 * sc;
            ctx.globalAlpha = mAlpha * pop;
            roundRectPath(ctx, p.x - lw * 0.5, ly - lh * 0.5, lw, lh, 6 * uiScale);
            ctx.fillStyle = 'rgba(127,29,29,0.92)'; ctx.fill();
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6 * uiScale; ctx.stroke();
            ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(lbl, p.x, ly + 0.5);
          }
          ctx.restore();
        }
      } else if (a.type === 'strike_event' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon);
        if (p.visible) {
          const sc = (a.scale || 1) * uiScale;
          const impactT = 0.48;
          const hit = el >= impactT;
          const uBmp = getUnitBmp(a.targetUnit || 'oil_tanker');
          ctx.save();
          // 1. Draw target ship/unit (shakes & tilts when bombed!)
          const shakeX = hit && el < impactT + 0.65 ? Math.sin(el * 65) * 4.5 * sc * (1 - (el - impactT) / 0.65) : 0;
          const shakeY = hit && el < impactT + 0.65 ? Math.cos(el * 55) * 3.5 * sc * (1 - (el - impactT) / 0.65) : 0;
          const tilt = hit ? Math.min(0.32, (el - impactT) * 0.22) : Math.sin(playT * 2.0) * 0.04;
          const sz = 92 * sc;
          ctx.save();
          ctx.translate(p.x + shakeX, p.y + shakeY);
          ctx.rotate(tilt);
          ctx.globalAlpha = mAlpha * (hit ? 0.92 : 1);
          ctx.shadowColor = hit ? 'rgba(239,68,68,0.8)' : 'rgba(0,0,0,0.7)';
          ctx.shadowBlur = hit ? 16 * sc : 10 * sc;
          if (uBmp && uBmp.complete && uBmp.naturalWidth) ctx.drawImage(uBmp, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();

          // 2. Incoming bomb / missile streak right before impact
          if (!hit) {
            const u = clamp01(el / impactT);
            const sx = p.x - 115 * sc, sy = p.y - 145 * sc;
            const cx = p.x - 35 * sc, cy = p.y - 125 * sc;
            const bx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * p.x;
            const by = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * p.y;
            const tx = 2 * (1 - u) * (cx - sx) + 2 * u * (p.x - cx);
            const ty = 2 * (1 - u) * (cy - sy) + 2 * u * (p.y - cy);
            const tailU = Math.max(0, u - 0.35);
            const tsx = (1 - tailU) * (1 - tailU) * sx + 2 * (1 - tailU) * tailU * cx + tailU * tailU * p.x;
            const tsy = (1 - tailU) * (1 - tailU) * sy + 2 * (1 - tailU) * tailU * cy + tailU * tailU * p.y;
            const grad = ctx.createLinearGradient(tsx, tsy, bx, by);
            grad.addColorStop(0, 'rgba(251,191,36,0)');
            grad.addColorStop(0.6, 'rgba(249,115,22,0.85)');
            grad.addColorStop(1, '#fef08a');
            ctx.beginPath(); ctx.moveTo(tsx, tsy); ctx.lineTo(bx, by);
            ctx.strokeStyle = grad; ctx.lineWidth = 4.2 * sc; ctx.lineCap = 'round'; ctx.stroke();
            const mBmp = getUnitBmp('ballistic_missile');
            ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(ty, tx));
            if (mBmp && mBmp.complete && mBmp.naturalWidth) ctx.drawImage(mBmp, -24 * sc, -24 * sc, 48 * sc, 48 * sc);
            ctx.restore();
          } else {
            // 3. Impact explosion + persistent fire & smoke plume right on the ship
            const postEl = el - impactT;
            if (postEl < 1.3) drawExplosion(ctx, p.x, p.y, postEl, 1.25 * sc, (a.id || 's').length * 19);
            drawTacticalEffect(ctx, p.x, p.y - 6 * sc, postEl, playT, 0.92 * sc, 'fire_smoke', '', '#f97316', 44 * sc);
          }
          if (a.label) {
            const lbl = String(a.label).toUpperCase().slice(0, 26);
            ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`;
            const lw = ctx.measureText(lbl).width + 20 * uiScale, lh = 24 * uiScale;
            const ly = p.y + 66 * sc;
            ctx.globalAlpha = mAlpha;
            roundRectPath(ctx, p.x - lw * 0.5, ly - lh * 0.5, lw, lh, 6 * uiScale);
            ctx.fillStyle = 'rgba(153,27,27,0.94)'; ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6 * uiScale; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(lbl, p.x, ly + 0.5);
          }
          ctx.restore();
        }
      } else if (a.type === 'explosion' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon); if (p.visible) drawExplosion(ctx, p.x, p.y, el, (a.scale || 1) * uiScale, (a.id || 'e').length * 17);
      } else if (a.type === 'tactical_effect' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon);
        if (p.visible) {
          const effSc = (a.scale || 1) * uiScale;
          const belowOccupied = placedMapAnchors.some((o) => Math.hypot(p.x - o.x, (p.y + 52 * effSc) - o.y) < 46 * uiScale);
          const lblOffY = belowOccupied ? -64 * effSc : 44 * effSc;
          resolveMapAnchorSlot(p.x, p.y + lblOffY, 48 * uiScale, false);
          drawTacticalEffect(ctx, p.x, p.y, el, playT, effSc, a.effect || 'radar_sweep', a.label, a.color, lblOffY);
        }
      } else if (a.type === 'nato_unit' && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        const p = proj(a.lat, a.lon);
        if (p.visible) {
          const slot = resolveMapAnchorSlot(p.x, p.y, 54 * uiScale);
          if (slot.moved) drawAnchorPinLeader(p.x, p.y, slot.x, slot.y, '#93c5fd');
          drawNatoUnit(ctx, slot.x, slot.y, el, (a.scale || 1) * uiScale, a.affiliation, a.symbol, a.echelon, a.label);
        }
      } else if (a.type === 'map_label') {
        const ml = String(a.label || a.name || a.text || '').trim();
        if (!ml || ml.toLowerCase() === 'undefined' || !Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
        const p = proj(a.lat, a.lon); if (!p.visible) continue;
        const pop = springPop(el / 0.32), fb = a.iso ? getFlagBitmap(a.iso) : null;
        ctx.save(); ctx.globalAlpha = mAlpha; ctx.font = `800 ${Math.round(15 * uiScale)}px Montserrat,sans-serif`;
        const pw = ctx.measureText(ml).width + (fb ? 28 * uiScale : 0) + 24 * uiScale, ph = 32 * uiScale, pad = 16 * uiScale;
        const baseLx = Math.max(pw * 0.5 + pad, Math.min(W - pw * 0.5 - pad, p.x + (a.offsetX ?? 0) * uiScale));
        const baseLy = Math.max(minSafeY, Math.min(maxSafeY, p.y + (a.offsetY ?? -34) * uiScale));
        const slot = resolveMapAnchorSlot(baseLx, baseLy, 52 * uiScale);
        const lx = Math.max(pw * 0.5 + pad, Math.min(W - pw * 0.5 - pad, slot.x));
        const ly = slot.y;
        ctx.fillStyle = a.color || '#facc15'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * uiScale; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5 * uiScale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (Math.hypot(lx - p.x, ly - p.y) > 18 * uiScale) { ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 1.8 * uiScale; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(lx, ly); ctx.stroke(); }
        ctx.translate(lx, ly); ctx.scale(pop, pop); ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 12 * uiScale;
        ctx.fillStyle = 'rgba(9,13,22,0.88)'; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5 * uiScale; roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 16 * uiScale); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
        let tx = -pw * 0.5 + 12 * uiScale; if (fb) { ctx.drawImage(fb, tx, -7.5 * uiScale, 20 * uiScale, 15 * uiScale); tx += 26 * uiScale; }
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(ml, tx, 0.5); ctx.restore();
      }
    }

    // Pass 3.5: Automatic Named Waypoint Dots & Labels (A -> B -> C -> Z)
    if(!doc) {
      const drawnLabels = [];
      (sc.assets || []).forEach((a) => {
        if (['map_label', 'population_cluster', 'pictogram', 'flagpole'].includes(a.type) && Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
          const p = proj(a.lat, a.lon);
          if (p.visible) drawnLabels.push({ x: p.x, y: p.y, name: String(a.label || '').toLowerCase() });
        }
      });
      const pinQueue = [];
      (sc.assets || []).forEach((a) => {
        if (!Array.isArray(a.waypointPins) || !a.waypointPins.length) return;
        const d = resolveAssetDelay(sc, a), el = localT - d;
        if (el < -0.15) return;
        const prog = a.path?.length >= 2 ? resolvePathProgress(sc, a, a.path, localT) : 1;
        const n = a.waypointPins.length;
        a.waypointPins.forEach((wp, wi) => {
          const threshold = wi === 0 ? 0 : Math.max(0.05, (wi / Math.max(1, n - 1)) - 0.14);
          if (prog >= threshold) {
            pinQueue.push({ ...wp, isDest: wi === n - 1 && a.type === 'unit_move', reveal: clamp01((prog - threshold) / 0.16 + (wi === 0 ? 1 : 0)) });
          }
        });
      });
      if (sc.focusPlace) {
        const fm = resolvePlaceMeta(sc.focusPlace);
        if (fm && fm.name) pinQueue.push({ name: fm.name, lat: fm.lat, lon: fm.lon, kind: fm.kind || 'city', iso: fm.iso, isDest: false, reveal: clamp01(localT / 0.35) });
      }
      const kindCol = { base: '#ef4444', strait: '#38bdf8', sea: '#0ea5e9', port: '#22d3ee', lake: '#38bdf8', country: '#facc15', city: '#fbbf24' };
      for (const wp of pinQueue) {
        const p = proj(wp.lat, wp.lon);
        if (!p.visible) continue;
        const nmLow = wp.name.toLowerCase();
        if (drawnLabels.some((dl) => dl.name === nmLow || Math.hypot(dl.x - p.x, dl.y - p.y) < 46 * uiScale)) continue;
        drawnLabels.push({ x: p.x, y: p.y, name: nmLow });
        const pop = springPop(wp.reveal);
        const col = wp.isDest ? '#ef4444' : (kindCol[wp.kind] || '#fbbf24');
        ctx.save();
        ctx.globalAlpha = 0.94 * mAlpha;
        // Subtle pulsing tactical ring + dot
        const ringR = (6 + ((playT * 1.1) % 1) * 10) * uiScale;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6 * uiScale;
        ctx.globalAlpha = (1 - ((playT * 1.1) % 1)) * 0.55 * mAlpha;
        ctx.beginPath(); ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.96 * mAlpha;
        ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * uiScale;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4.6 * uiScale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Compact pill label
        const txt = wp.name.toUpperCase();
        ctx.font = `800 ${Math.round(11.5 * uiScale)}px Montserrat,sans-serif`;
        const pw = ctx.measureText(txt).width + 16 * uiScale, ph = 22 * uiScale;
        const lx = Math.max(pw * 0.5 + 10 * uiScale, Math.min(W - pw * 0.5 - 10 * uiScale, p.x));
        const ly = Math.max(76 * uiScale, Math.min(H - 128 * uiScale, p.y - 20 * uiScale));
        ctx.translate(lx, ly); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(9,13,22,0.84)'; ctx.strokeStyle = col; ctx.lineWidth = 1.3 * uiScale;
        roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 11 * uiScale); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, 0, 0.5);
        ctx.restore();
      }
    }

    if (!doc) {
    const mv = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    mv.addColorStop(0, 'rgba(0,0,0,0)'); mv.addColorStop(1, 'rgba(2,4,10,0.46)'); ctx.fillStyle = mv; ctx.fillRect(0, 0, W, H);
    if (sc.hudMode === 'night_vision' || sc.hudMode === 'thermal' || sc.hudMode === 'satellite_hud') {
      ctx.save();
      if (sc.hudMode === 'night_vision') { ctx.fillStyle = 'rgba(16,185,129,0.14)'; ctx.fillRect(0, 0, W, H); }
      else if (sc.hudMode === 'thermal') { ctx.fillStyle = 'rgba(249,115,22,0.12)'; ctx.fillRect(0, 0, W, H); }
      // Subtle scanlines + live satellite coordinates readout
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let sy = 0; sy < H; sy += Math.max(3, Math.round(4 * uiScale))) ctx.fillRect(0, sy, W, 1);
      ctx.font = `700 ${Math.round(10 * uiScale)}px monospace`; ctx.fillStyle = sc.hudMode === 'night_vision' ? '#86efac' : '#38bdf8';
      ctx.textAlign = 'left'; ctx.fillText(`REC ● ${cam.lat.toFixed(2)}°N ${cam.lon.toFixed(2)}°E  Z:${cam.zoom.toFixed(1)}x`, 16 * uiScale, H - 18 * uiScale);
      ctx.restore();
    }
    }

    // Pass 4: Editorial On-Map Overlays (Auto-stacked vertical HUD band manager prevents banner/chart/subtitle collisions)
    const hudBands = [];
    const hudTopMin = (projObj.showTopHud ? 82 : 24) * uiScale;
    const hudBotMax = projObj.showCaptions ? H * (projObj.aspect === '9:16' ? 0.74 : 0.81) : H - 30 * uiScale;
    function claimHudBand(desiredCy, boxH, gap = 12 * uiScale) {
      const half = boxH * 0.5;
      const clampCy = (y) => Math.max(hudTopMin + half, Math.min(Math.max(hudTopMin + half, hudBotMax - half), y));
      let cy = clampCy(desiredCy);
      for (let tries = 0; tries < 10; tries++) {
        const hit = hudBands.find((b) => (cy - half - gap) < b.y1 && (cy + half + gap) > b.y0);
        if (!hit) break;
        const down = hit.y1 + gap + half;
        const up = hit.y0 - gap - half;
        if (down + half <= hudBotMax) cy = down;
        else if (up - half >= hudTopMin) cy = up;
        else { cy = clampCy(down); break; }
      }
      hudBands.push({ y0: cy - half, y1: cy + half });
      return cy;
    }

    for (const a of sc.assets || []) {
      const el = localT - resolveAssetDelay(sc, a); if (el < 0) continue;
      if (a.type === 'leader_cutout') {
        let cx = W * (a.xPct ?? 0.5), cy = H * (a.yPct ?? 0.30);
        let pinnedToGeo = false;
        if (typeof a.lat === 'number' && typeof a.lon === 'number') {
          const p = proj(a.lat, a.lon); if (!p.visible) continue;
          cx = Math.max(W * 0.22, Math.min(W * 0.78, p.x));
          cy = Math.max(H * 0.18, Math.min(H * 0.68, p.y - 38 * uiScale));
          pinnedToGeo = true;
        }
        const pop = springPop(el / 0.36);
        const fb = a.iso ? getFlagBitmap(a.iso) : null, infoC = a.iso ? COUNTRY_BY_ISO[normalizeIso(a.iso)] : null;
        const nt = (a.name || infoC?.name || 'DIPLOMASI').toUpperCase();
        const maxW = Math.min(W * 0.68, 280 * uiScale);
        const ls = [];
        if (a.quote) {
          ctx.font = `italic 600 ${Math.round(12.5 * uiScale)}px Inter,sans-serif`;
          const ws = `"${a.quote}"`.split(' '); let cur = '';
          for (const w of ws) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW - 34 * uiScale && cur) { ls.push(cur); cur = w; } else cur = t; }
          if (cur) ls.push(cur);
        }
        ctx.font = `900 ${Math.round(13 * uiScale)}px Montserrat,sans-serif`;
        const titleW = ctx.measureText(nt).width + 58 * uiScale;
        ctx.font = `italic 600 ${Math.round(12.5 * uiScale)}px Inter,sans-serif`;
        const quoteW = ls.length ? Math.max(...ls.map((l) => ctx.measureText(l).width)) + 34 * uiScale : 0;
        const cardW = Math.max(150 * uiScale, Math.min(maxW, Math.max(titleW, quoteW)));
        const lh = 17.5 * uiScale, cardH = 44 * uiScale + ls.length * lh;
        if (!pinnedToGeo) cy = claimHudBand(cy, cardH);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
        ctx.shadowColor = 'rgba(0,0,0,0.78)'; ctx.shadowBlur = 18 * uiScale; ctx.shadowOffsetY = 6 * uiScale;
        ctx.fillStyle = 'rgba(9,13,22,0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.4 * uiScale;
        roundRectPath(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, 12 * uiScale); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = '#f59e0b';
        roundRectPath(ctx, -cardW * 0.5 + 4 * uiScale, -cardH * 0.5 + 6 * uiScale, 4 * uiScale, cardH - 12 * uiScale, 2 * uiScale); ctx.fill();
        const fr = 12 * uiScale, fx = -cardW * 0.5 + 26 * uiScale, fy = -cardH * 0.5 + 21 * uiScale;
        ctx.save(); ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        if (fb) { ctx.clip(); ctx.drawImage(fb, fx - fr * 1.35, fy - fr, fr * 2.7, fr * 2); }
        else { ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(9 * uiScale)}px Montserrat,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((infoC?.alpha2 || 'GL').toUpperCase(), fx, fy + 0.5); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5 * uiScale; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.stroke();
        ctx.font = `900 ${Math.round(12.5 * uiScale)}px Montserrat,sans-serif`;
        ctx.fillStyle = '#facc15'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(nt, fx + fr + 9 * uiScale, fy + 0.5);
        if (ls.length) {
          ctx.font = `italic 600 ${Math.round(12.5 * uiScale)}px Inter,sans-serif`;
          ctx.fillStyle = '#e2e8f0';
          ls.forEach((l, i) => ctx.fillText(l, -cardW * 0.5 + 16 * uiScale, -cardH * 0.5 + 42 * uiScale + i * lh));
        }
        ctx.restore();
      } else if (a.type === 'hook_banner') {
        const ad = a.duration || 3.4; if (el > ad + 0.4) continue;
        const rh = String(a.headline || a.text || a.title || sc.title || '').trim();
        const hl = (!rh || rh.toUpperCase() === 'HEADLINE' ? String(sc.title || state.project.title || 'GEOPOLITIK') : rh).toUpperCase();
        const s0 = slamScale(el / 0.34), fo = el > ad ? clamp01(1 - (el - ad) / 0.4) : 1;
        const bh = 62 * uiScale;
        const cy = claimHudBand(H * (a.yPct ?? 0.19), bh + (a.subline ? 28 * uiScale : 8 * uiScale));
        ctx.save(); ctx.globalAlpha = fo; ctx.translate(W * 0.5, cy); ctx.rotate(-0.045); ctx.scale(s0, s0);
        let fs = Math.round(36 * uiScale); ctx.font = `italic 900 ${fs}px Montserrat,sans-serif`;
        const mw = ctx.measureText(hl).width; if (mw > W * 0.86) { fs = Math.round(fs * (W * 0.86 / mw)); ctx.font = `italic 900 ${fs}px Montserrat,sans-serif`; }
        const bw = ctx.measureText(hl).width + 56 * uiScale;
        ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 22 * uiScale; ctx.fillStyle = a.color || '#dc2626';
        ctx.beginPath(); ctx.moveTo(-bw * 0.52, -bh * 0.46); ctx.lineTo(bw * 0.5, -bh * 0.52); ctx.lineTo(bw * 0.54, -bh * 0.12); ctx.lineTo(bw * 0.49, bh * 0.48); ctx.lineTo(-bw * 0.5, bh * 0.52); ctx.lineTo(-bw * 0.55, bh * 0.08); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 7 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(hl, 0, 2 * uiScale); ctx.fillStyle = '#fff'; ctx.fillText(hl, 0, 2 * uiScale);
        if (a.subline) { ctx.font = `800 ${Math.round(14.5 * uiScale)}px Montserrat,sans-serif`; ctx.lineWidth = 5 * uiScale; ctx.strokeText(String(a.subline).toUpperCase(), 0, bh * 0.86); ctx.fillStyle = '#fef08a'; ctx.fillText(String(a.subline).toUpperCase(), 0, bh * 0.86); }
        ctx.restore();
      } else if (a.type === 'hud_line_chart' && a.points?.length >= 2) {
        const ad = a.duration || 4.2; if (el > ad + 0.4) continue;
        const pop = easeOutCubic(Math.min(1, el / 0.35)), dp = easeInOutCubic(clamp01((el - 0.15) / 1.4)), fo = el > ad ? clamp01(1 - (el - ad) / 0.4) : 1;
        const cW = Math.min(W * 0.88, 520 * uiScale), cH = 200 * uiScale;
        const cy = claimHudBand(H * (a.yPct ?? 0.56), cH);
        ctx.save(); ctx.globalAlpha = pop * fo; ctx.translate(W * (a.xPct ?? 0.5) - cW * 0.5, cy - cH * 0.5);
        ctx.fillStyle = 'rgba(7,11,20,0.84)'; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5 * uiScale; roundRectPath(ctx, 0, 0, cW, cH, 14 * uiScale); ctx.fill(); ctx.stroke();
        ctx.font = `900 ${Math.round(14 * uiScale)}px Montserrat,sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(String(a.title || 'TREN').toUpperCase(), 18 * uiScale, 26 * uiScale);
        const gx = 46 * uiScale, gy = 44 * uiScale, gw = cW - 66 * uiScale, gh = cH - 76 * uiScale;
        const vs = a.points.map((p) => Number(p.value) || 0), mn = Math.min(...vs), mx = Math.max(...vs), sp = Math.max(0.001, mx - mn);
        const ptXY = (i) => ({ x: gx + (i / (a.points.length - 1)) * gw, y: gy + gh - ((vs[i] - mn) / sp) * gh });
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = Math.max(1, uiScale);
        for (let g = 0; g <= 3; g++) { const yy = gy + (g / 3) * gh; ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke(); }
        if (a.highlightBand) {
          const x1 = ptXY(Math.max(0, a.highlightBand.fromIdx)).x, x2 = ptXY(Math.min(a.points.length - 1, a.highlightBand.toIdx)).x;
          ctx.fillStyle = a.highlightBand.color || 'rgba(239,68,68,0.24)'; ctx.fillRect(x1, gy, x2 - x1, gh);
        }
        const totS = a.points.length - 1, mf = totS * dp, col = a.color || '#facc15';
        ctx.strokeStyle = col; ctx.lineWidth = 3.5 * uiScale; ctx.shadowColor = col; ctx.shadowBlur = 12 * uiScale; ctx.lineJoin = 'round';
        ctx.beginPath(); const f0 = ptXY(0); ctx.moveTo(f0.x, f0.y);
        for (let i = 1; i <= Math.floor(mf); i++) { const p = ptXY(i); ctx.lineTo(p.x, p.y); }
        const rem = mf - Math.floor(mf);
        if (rem > 0 && Math.floor(mf) < totS) { const pA = ptXY(Math.floor(mf)), pB = ptXY(Math.floor(mf) + 1); ctx.lineTo(lerp(pA.x, pB.x, rem), lerp(pA.y, pB.y, rem)); }
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.font = `700 ${Math.round(11 * uiScale)}px "JetBrains Mono",monospace`; ctx.fillStyle = '#cbd5e1'; ctx.textAlign = 'center';
        const step = Math.max(1, Math.ceil(a.points.length / 5));
        for (let i = 0; i < a.points.length; i += step) { const p = ptXY(i); ctx.fillText(String(a.points[i].label || ''), p.x, gy + gh + 18 * uiScale); }
        ctx.restore();
      } else if (a.type === 'threat_meter') {
        const lvl = clamp01((Number(a.level ?? 75) || 75) / 100) * easeOutCubic(Math.min(1, el / 0.8));
        const bw = Math.min(W * 0.68, 250 * uiScale), bh = 46 * uiScale;
        const cx = W * (a.xPct ?? 0.5), cy = claimHudBand(H * (a.yPct ?? 0.21), bh);
        const pop = springPop(el / 0.3);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(9,13,22,0.9)'; ctx.strokeStyle = 'rgba(239,68,68,0.55)'; ctx.lineWidth = 1.6 * uiScale;
        roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 10 * uiScale); ctx.fill(); ctx.stroke();
        ctx.font = `900 ${Math.round(10.5 * uiScale)}px Montserrat,sans-serif`; ctx.fillStyle = '#fca5a5'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(String(a.title || 'LEVEL ANCAMAN').toUpperCase(), -bw * 0.5 + 12 * uiScale, -bh * 0.5 + 14 * uiScale);
        ctx.textAlign = 'right'; ctx.fillStyle = '#fef08a';
        ctx.fillText(String(a.status || `${Math.round(lvl * 100)}%`).toUpperCase(), bw * 0.5 - 12 * uiScale, -bh * 0.5 + 14 * uiScale);
        const barW = bw - 24 * uiScale, barH = 10 * uiScale, bx = -bw * 0.5 + 12 * uiScale, by = bh * 0.5 - 18 * uiScale;
        ctx.fillStyle = '#1e293b'; roundRectPath(ctx, bx, by, barW, barH, 5 * uiScale); ctx.fill();
        const mg = ctx.createLinearGradient(bx, 0, bx + barW, 0);
        mg.addColorStop(0, '#22c55e'); mg.addColorStop(0.5, '#f59e0b'); mg.addColorStop(1, '#ef4444');
        ctx.fillStyle = mg; roundRectPath(ctx, bx, by, Math.max(8 * uiScale, barW * lvl), barH, 5 * uiScale); ctx.fill();
        ctx.restore();
      } else if (a.type === 'versus_card') {
        const cw = Math.min(W * 0.82, 310 * uiScale), ch = 54 * uiScale;
        const cx = W * (a.xPct ?? 0.5), cy = claimHudBand(H * (a.yPct ?? 0.23), ch);
        const pop = springPop(el / 0.34);
        const fA = a.isoA ? getFlagBitmap(a.isoA) : null, fB = a.isoB ? getFlagBitmap(a.isoB) : null;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(9,13,22,0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5 * uiScale;
        roundRectPath(ctx, -cw * 0.5, -ch * 0.5, cw, ch, 12 * uiScale); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 17 * uiScale, 0, Math.PI * 2); ctx.fill();
        ctx.font = `900 ${Math.round(13 * uiScale)}px Montserrat,sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VS', 0, 1);
        ctx.textAlign = 'left'; ctx.fillStyle = '#93c5fd'; ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`;
        if (fA) ctx.drawImage(fA, -cw * 0.5 + 10 * uiScale, -10 * uiScale, 26 * uiScale, 19 * uiScale);
        ctx.fillText(String(a.labelA || 'A').toUpperCase().slice(0, 14), -cw * 0.5 + (fA ? 42 : 12) * uiScale, -6 * uiScale);
        ctx.font = `800 ${Math.round(11 * uiScale)}px Inter,sans-serif`; ctx.fillStyle = '#fef08a';
        ctx.fillText(String(a.statA || ''), -cw * 0.5 + (fA ? 42 : 12) * uiScale, 11 * uiScale);
        ctx.textAlign = 'right'; ctx.fillStyle = '#fca5a5'; ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`;
        if (fB) ctx.drawImage(fB, cw * 0.5 - 36 * uiScale, -10 * uiScale, 26 * uiScale, 19 * uiScale);
        ctx.fillText(String(a.labelB || 'B').toUpperCase().slice(0, 14), cw * 0.5 - (fB ? 42 : 12) * uiScale, -6 * uiScale);
        ctx.font = `800 ${Math.round(11 * uiScale)}px Inter,sans-serif`; ctx.fillStyle = '#fef08a';
        ctx.fillText(String(a.statB || ''), cw * 0.5 - (fB ? 42 : 12) * uiScale, 11 * uiScale);
        ctx.restore();
      } else if (a.type === 'news_badge') {
        const pop = springPop(el / 0.25), txt = String(a.text || 'BREAKING').toUpperCase(), sub = String(a.subtext || '').toUpperCase();
        ctx.save(); ctx.translate(18 * uiScale, (projObj.showTopHud ? 78 : 26) * uiScale); ctx.scale(pop, pop);
        ctx.font = `900 ${Math.round(11 * uiScale)}px Montserrat,sans-serif`;
        const w1 = ctx.measureText(txt).width + 24 * uiScale, h = 24 * uiScale;
        ctx.fillStyle = a.color || '#dc2626'; roundRectPath(ctx, 0, 0, w1, h, 4 * uiScale); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10 * uiScale, h * 0.5, 3.5 * uiScale * (0.6 + 0.4 * Math.sin(playT * 8)), 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 18 * uiScale, h * 0.5 + 0.5);
        if (sub) {
          const w2 = ctx.measureText(sub).width + 18 * uiScale;
          ctx.fillStyle = 'rgba(9,13,22,0.88)'; roundRectPath(ctx, w1 + 4 * uiScale, 0, w2, h, 4 * uiScale); ctx.fill();
          ctx.fillStyle = '#facc15'; ctx.fillText(sub, w1 + 13 * uiScale, h * 0.5 + 0.5);
        }
        ctx.restore();
      } else if (a.type === 'editorial_stamp') {
        const txt = String(a.text || a.label || 'RAHASIA').toUpperCase();
        const col = a.color || '#ef4444';
        const slam = el < 0.18 ? lerp(2.2, 1.0, easeOutCubic(el / 0.18)) : 1.0;
        const ph = 42 * uiScale;
        const cx = W * (a.xPct ?? 0.5), cy = claimHudBand(H * (a.yPct ?? 0.23), ph + 8 * uiScale);
        ctx.save(); ctx.globalAlpha = 0.92 * mAlpha; ctx.translate(cx, cy); ctx.rotate(-0.14); ctx.scale(slam, slam);
        ctx.font = `900 ${Math.round(24 * uiScale)}px Montserrat,sans-serif`;
        const pw = ctx.measureText(txt).width + 32 * uiScale;
        ctx.fillStyle = 'rgba(9,13,22,0.72)'; ctx.strokeStyle = col; ctx.lineWidth = 4 * uiScale;
        roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 6 * uiScale); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1.4 * uiScale; roundRectPath(ctx, -pw * 0.5 + 5 * uiScale, -ph * 0.5 + 5 * uiScale, pw - 10 * uiScale, ph - 10 * uiScale, 3 * uiScale); ctx.stroke();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 1); ctx.restore();
      } else if (a.type === 'callout_stat') {
        const ad = a.duration || 3.2; if (el > ad + 0.35) continue;
        const pop = springPop(el / 0.34), fo = el > ad ? clamp01(1 - (el - ad) / 0.35) : 1;
        const raw = String(a.value || ''), m = raw.match(/^([^0-9]*)([0-9]+(?:[.,][0-9]+)?)(.*)$/);
        let disp = raw;
        if (m) {
          const tgt = parseFloat(m[2].replace(',', '.')), c = tgt * easeOutCubic(Math.min(1, el / 0.95));
          disp = `${m[1]}${m[2].includes('.') || m[2].includes(',') ? c.toFixed(1) : Math.round(c)}${m[3]}`;
        }
        const statH = (a.label ? 78 : 52) * uiScale;
        const cy = claimHudBand(H * (a.yPct ?? 0.21), statH);
        ctx.save(); ctx.globalAlpha = fo; ctx.translate(W * (a.xPct ?? 0.5), cy - (a.label ? 10 * uiScale : 0)); ctx.scale(pop, pop);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.88)'; ctx.shadowBlur = 18 * uiScale;
        ctx.font = `italic 900 ${Math.round(46 * uiScale)}px Montserrat,sans-serif`; ctx.lineWidth = 8 * uiScale; ctx.strokeStyle = '#090d16'; ctx.strokeText(disp, 0, 0); ctx.fillStyle = a.color || '#facc15'; ctx.fillText(disp, 0, 0);
        if (a.label) { ctx.font = `800 ${Math.round(14.5 * uiScale)}px Montserrat,sans-serif`; ctx.lineWidth = 5 * uiScale; ctx.strokeText(String(a.label).toUpperCase(), 0, 33 * uiScale); ctx.fillStyle = '#fff'; ctx.fillText(String(a.label).toUpperCase(), 0, 33 * uiScale); }
        ctx.restore();
      }
    }

    if (flash > 0.01) { ctx.fillStyle = `rgba(255,245,225,${flash})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore(); // end shake

    // Watermark
    if(doc)gsFrame(ctx,original,projObj,sIdx,localT,W,H,uiScale);
    if (doc){if(source!=="studio"&&layoutKind(original)!=="field")docCredits(ctx,source,W,H,uiScale);} else {
    ctx.save(); ctx.globalAlpha = 0.26;
    const wx = projObj.aspect === '9:16' ? W * 0.84 : W * 0.92, wy = H * 0.14, wr = 24 * uiScale;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * uiScale; ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `900 ${Math.round(12 * uiScale)}px Montserrat,sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MKM', wx, wy + 0.5);
    ctx.restore();
    }

    // Broadcast-Sized Auto-Fit Top Documentary HUD
    if (projObj.showTopHud) {
      const pop = playT < 0.5 ? springPop(playT / 0.4) : 1;
      ctx.save(); ctx.translate(W * 0.5, 48 * uiScale); ctx.scale(pop, pop);
      const yT = String(sc.year || '2026'), tT = String(sc.title || 'Babak').trim();
      ctx.font = `700 ${Math.round(18 * uiScale)}px Oswald,sans-serif`; const yw = ctx.measureText(yT).width;
      let tfs = Math.round(16 * uiScale); ctx.font = `800 ${tfs}px Inter,sans-serif`; let tw = ctx.measureText(tT).width;
      const maxP = W * 0.92, chW = yw + 52 * uiScale;
      if (tw + chW > maxP) { tfs = Math.max(Math.round(11.5 * uiScale), Math.floor(tfs * ((maxP - chW) / Math.max(1, tw)))); ctx.font = `800 ${tfs}px Inter,sans-serif`; tw = ctx.measureText(tT).width; }
      const totW = Math.min(maxP, tw + chW), ph = 40 * uiScale;
      ctx.fillStyle = 'rgba(7,11,20,0.82)'; ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 1.6 * uiScale;
      roundRectPath(ctx, -totW * 0.5, -ph * 0.5, totW, ph, ph * 0.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626'; roundRectPath(ctx, -totW * 0.5 + 6 * uiScale, -ph * 0.5 + 5 * uiScale, yw + 18 * uiScale, ph - 10 * uiScale, 14 * uiScale); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(17.5 * uiScale)}px Oswald,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(yT, -totW * 0.5 + 6 * uiScale + (yw + 18 * uiScale) * 0.5, 0.5);
      ctx.fillStyle = '#f8fafc'; ctx.font = `800 ${tfs}px Inter,sans-serif`; ctx.textAlign = 'left'; ctx.fillText(tT, -totW * 0.5 + yw + 34 * uiScale, 0.5);
      ctx.restore();
    }

    // MKM Bold Italic Karaoke Subtitles
    if(doc&&projObj.showCaptions&&sc.narration)(enhanced(original)?filmCaptions:docCaptions)(ctx,original,projObj,localT,W,H,uiScale);else
    if (projObj.showCaptions && sc.narration) {
      const timings = getSceneWordTimings(sc);
      if (timings.length) {
        let ai = 0; for (let i = 0; i < timings.length; i++) { if (localT >= timings[i].start - 0.04) ai = i; else break; }
        const cs = projObj.aspect === '9:16' ? 3 : 6, c0 = Math.floor(ai / cs) * cs, ch = timings.slice(c0, c0 + cs);
        ctx.save();
        let fs = Math.round((projObj.aspect === '9:16' ? 36 : 32) * uiScale);
        const calc = (s) => {
          ctx.font = `italic 900 ${s}px Montserrat,Inter,sans-serif`;
          const sp = s * 0.56, rw = ch.map((w) => ctx.measureText(w.word.toUpperCase()).width);
          const sw = rw.map((w, i) => c0 + i === ai ? w * 1.12 + s * 0.12 : w);
          return { sp, sw, tot: sw.reduce((a, b) => a + b, 0) + sp * Math.max(0, ch.length - 1) };
        };
        let lo = calc(fs);
        if (lo.tot > W * 0.86) { fs = Math.max(Math.round(19 * uiScale), Math.floor(fs * (W * 0.86 / lo.tot))); lo = calc(fs); }
        let cx = W * 0.5 - lo.tot * 0.5, by = projObj.aspect === '9:16' ? H * 0.81 : H * 0.89;
        ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.92)'; ctx.shadowBlur = 16 * uiScale; ctx.shadowOffsetY = 5 * uiScale;
        ch.forEach((wt, i) => {
          const isA = c0 + i === ai, t = wt.word.toUpperCase(), wW = lo.sw[i];
          ctx.save(); ctx.translate(cx + wW * 0.5, by); if (isA) ctx.scale(1.09, 1.09);
          ctx.lineWidth = Math.max(5, fs * 0.21); ctx.lineJoin = 'round'; ctx.strokeStyle = '#090d16'; ctx.textAlign = 'center';
          ctx.strokeText(t, 0, 0); ctx.fillStyle = isA ? '#facc15' : '#fff'; ctx.fillText(t, 0, 0); ctx.restore();
          cx += wW + lo.sp;
        });
        ctx.restore();
      }
    }

    if (!doc && sc.cameraMotion === 'closing_fade' && localT > dur - 1.15) {
      ctx.fillStyle = `rgba(2,4,10,${easeInOutCubic((localT - (dur - 1.15)) / 1.15) * 0.92})`; ctx.fillRect(0, 0, W, H);
    }

    // Safe Zone Guides (works for both 9:16 Shorts/Reels AND 16:9 Broadcast)
    if (projObj.showSafeZone && !state.isRecording) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244,63,94,0.65)';
      ctx.fillStyle = 'rgba(244,63,94,0.12)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      if (projObj.aspect === '9:16') {
        ctx.fillRect(0, H * 0.85, W, H * 0.15); ctx.strokeRect(1, H * 0.85, W - 2, H * 0.15 - 1);
        ctx.fillRect(W * 0.85, H * 0.45, W * 0.15, H * 0.4); ctx.strokeRect(W * 0.85, H * 0.45, W * 0.15 - 1, H * 0.4);
      } else {
        ctx.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9);
        ctx.strokeStyle = 'rgba(250,204,21,0.55)';
        ctx.strokeRect(W * 0.1, H * 0.1, W * 0.8, H * 0.8);
      }
      ctx.restore();
    }
    return info;
  }

  // =========================================================================
  // 5. DEMO PROJECT (6 SCENES)
  // =========================================================================
  function createDemoProject() {
    return {
      title: 'Wilayah Rusia yang Diincar China?',
      topic: 'Wilayah Timur Jauh Rusia yang sangat dibutuhkan China secara energi, demografi, dan militer Pasifik',
      aspect: '9:16', mapTheme: 'mkm_satellite',
      showTopHud: true, showCaptions: true, showSafeZone: false, bgmEnabled: true, sfxEnabled: true,
      scenes: [
        {
          id: 'mkm-1', title: 'Mengapa China Mengincar Timur Jauh?', year: '2026', duration: 5.4,
          narration: 'Tahukah kamu, ada satu wilayah raksasa milik Rusia yang diam-diam sangat dibutuhkan China untuk mengamankan masa depan energinya?',
          cameraMotion: 'orbital_dive', camera: { lat: 47.5, lon: 118.0, zoom: 2.35, pitch: 20, bearing: 0 },
          highlights: [{ iso: '643', color: '#dc2626', flagFill: true, opacity: 0.65 }, { iso: '156', color: '#ef4444', flagFill: true, opacity: 0.7 }],
          assets: [
            { id: 'a1-hook', type: 'hook_banner', headline: 'WILAYAH RUSIA INCARAN CHINA?', subline: 'ENERGI · DEMOGRAFI · PASIFIK', color: '#dc2626', yPct: 0.2, delay: 0.15, duration: 3.1 },
            { id: 'a1-fru', type: 'flagpole', lat: 56.0, lon: 108.0, iso: '643', triggerWord: 'Rusia' },
            { id: 'a1-fcn', type: 'flagpole', lat: 36.5, lon: 112.0, iso: '156', triggerWord: 'China' },
          ],
        },
        {
          id: 'mkm-2', title: 'Ketimpangan Populasi Perbatasan', year: 'PERBATASAN', duration: 5.8,
          narration: 'Lihat saja garis perbatasan sepanjang Sungai Amur ini. Di sisi Rusia wilayahnya super luas tapi penduduknya cuma delapan juta, sementara di sisi China padat hingga seratus sepuluh juta jiwa!',
          cameraMotion: 'tactical_drift', camera: { lat: 48.2, lon: 127.5, zoom: 3.85, pitch: 28, bearing: 0 },
          highlights: [{ iso: '643', color: '#dc2626', flagFill: false, opacity: 0.32 }, { iso: '156', color: '#dc2626', flagFill: true, opacity: 0.62 }],
          assets: [
            { id: 'a2-sub', type: 'subregion_fill', color: '#10b981', label: 'TIMUR JAUH RUSIA', labelLat: 55.2, labelLon: 129.0, opacity: 0.52, delay: 0.15, polygon: [[56.5, 118], [58, 138], [43.2, 135.5], [42.8, 131], [48.5, 134.8], [53.4, 121.5]] },
            { id: 'a2-bdr', type: 'border_trace', color: '#facc15', triggerWord: 'perbatasan', duration: 1.9, path: [[50, 116.5], [53.4, 121.5], [51.5, 126.8], [48.5, 134.8], [45, 133.2], [42.5, 130.7]] },
            { id: 'a2-pru', type: 'population_cluster', lat: 52.0, lon: 128.8, count: 1, label: '8 JUTA JIWA', color: '#ffffff', triggerWord: 'delapan' },
            { id: 'a2-pcn', type: 'population_cluster', lat: 44.0, lon: 125.0, count: 12, spreadPx: 25, label: '110 JUTA JIWA', color: '#fef08a', triggerWord: 'padat' },
            { id: 'a2-lbl', type: 'map_label', lat: 48.48, lon: 135.08, label: 'Sungai Amur', color: '#facc15', offsetX: -72, offsetY: -26, triggerWord: 'Amur' },
          ],
        },
        {
          id: 'mkm-3', title: 'Harta Karun Energi & Pipa Siberia', year: 'ENERGI', duration: 6.4,
          narration: 'Bukan cuma tanah kosong. Di bawahnya tersimpan cadangan minyak, gas alam, batu bara, kayu, dan mineral langka yang mengalir langsung ke selatan lewat pipa raksasa Power of Siberia.',
          cameraMotion: 'follow_route', camera: { lat: 49.5, lon: 123.5, zoom: 3.35, pitch: 26, bearing: 0 },
          highlights: [{ iso: '156', color: '#dc2626', flagFill: true, opacity: 0.52 }],
          assets: [
            { id: 'a3-sub', type: 'subregion_fill', color: '#10b981', opacity: 0.45, delay: 0.05, polygon: [[60.5, 114], [61, 141], [43.2, 135.5], [48.5, 134.8], [53.4, 121.5]] },
            { id: 'a3-oil', type: 'pictogram', icon: 'oil_barrel', lat: 57.5, lon: 117.5, label: 'Minyak', triggerWord: 'minyak' },
            { id: 'a3-gas', type: 'pictogram', icon: 'gas_cylinder', lat: 58.6, lon: 126.2, label: 'Gas', triggerWord: 'gas' },
            { id: 'a3-coal', type: 'pictogram', icon: 'coal_cart', lat: 53.0, lon: 122.0, label: 'Batu Bara', triggerWord: 'batu' },
            { id: 'a3-timb', type: 'pictogram', icon: 'timber_logs', lat: 51.0, lon: 131.0, label: 'Kayu', triggerWord: 'kayu' },
            { id: 'a3-min', type: 'pictogram', icon: 'mineral_crystal', lat: 56.5, lon: 133.2, label: 'Mineral', triggerWord: 'mineral' },
            { id: 'a3-pipe', type: 'glowing_pipeline', label: 'Power of Siberia', color: '#fbbf24', delay: 1.5, duration: 3.0, followPath: true, path: [[60.2, 121.8], [55.8, 124.8], [50.2, 127.5], [45.8, 126.5], [41.8, 123.4], [39.9, 116.4]] },
            { id: 'a3-arr', type: 'tapered_arrow', color: '#ea580c', secondaryColor: '#facc15', delay: 2.3, duration: 2.2, path: [[54.5, 132.5], [48.5, 130.5], [42.2, 126.5]] },
          ],
        },
        {
          id: 'mkm-4', title: 'Lonjakan Dagang Pelabuhan Pasifik', year: '2022–2026', duration: 5.0,
          narration: 'Sejak pelabuhan Vladivostok dibuka untuk ekspor China, arus kapal kargo dan perdagangan lintas perbatasan melonjak tajam lebih dari dua ratus persen!',
          cameraMotion: 'tactical_drift', camera: { lat: 42.5, lon: 132.5, zoom: 4.45, pitch: 30, bearing: 0 },
          highlights: [{ iso: '643', color: '#dc2626', flagFill: true, opacity: 0.45 }, { iso: '156', color: '#ef4444', flagFill: true, opacity: 0.58 }],
          assets: [
            { id: 'a4-port', type: 'pictogram', icon: 'anchor_port', lat: 43.12, lon: 131.88, label: 'Vladivostok', triggerWord: 'Vladivostok' },
            { id: 'a4-ship', type: 'unit_move', unit: 'cargo_ship', flagIso: '156', triggerWord: 'kapal', duration: 3.8, path: [[43.0, 131.9], [40.6, 133.5], [37.2, 132.2], [34.5, 127.0]] },
            { id: 'a4-arr', type: 'tapered_arrow', color: '#22c55e', secondaryColor: '#facc15', delay: 0.45, duration: 2.2, path: [[45.8, 126.6], [44.2, 129.8], [43.1, 131.9]] },
            { id: 'a4-ch', type: 'hud_line_chart', title: 'PERDAGANGAN RUSIA – CHINA (MILIAR USD)', color: '#facc15', xPct: 0.5, yPct: 0.62, delay: 0.8, duration: 3.9, highlightBand: { fromIdx: 3, toIdx: 5, color: 'rgba(239,68,68,0.25)' }, points: [{ label: '2020', value: 107 }, { label: '2021', value: 146 }, { label: '2022', value: 190 }, { label: '2023', value: 240 }, { label: '2024', value: 256 }, { label: '2026', value: 285 }] },
            { id: 'a4-st', type: 'callout_stat', value: '+200%', label: 'LONJAKAN EKSPOR PASIFIK', color: '#22c55e', xPct: 0.5, yPct: 0.22, triggerWord: 'melonjak', duration: 2.8 },
          ],
        },
        {
          id: 'mkm-5', title: 'Deterensi Rudal & Armada Pasifik', year: 'MILITER', duration: 6.4,
          narration: 'Di sisi militer, pangkalan kapal selam nuklir Rusia di Pasifik dan jangkauan rudal balistik sejauh dua ribu tujuh ratus kilometer membuat keseimbangan kekuatan kawasan berubah drastis.',
          cameraMotion: 'theater_pullback', camera: { lat: 41.0, lon: 141.0, zoom: 3.1, pitch: 24, bearing: 0 },
          highlights: [{ iso: '643', color: '#dc2626', flagFill: true, opacity: 0.58 }, { iso: '156', color: '#ef4444', flagFill: true, opacity: 0.55 }, { iso: '392', color: '#3b82f6', flagFill: true, opacity: 0.55 }],
          assets: [
            { id: 'a5-sub', type: 'unit_move', unit: 'nuclear_sub', flagIso: '643', triggerWord: 'selam', duration: 4.5, path: [[52.8, 158.6], [48, 154], [43.5, 149.5]] },
            { id: 'a5-car', type: 'unit_move', unit: 'aircraft_carrier', flagIso: '840', delay: 0.7, duration: 4.8, path: [[31.5, 144.5], [34.2, 141], [36.5, 139.8]] },
            { id: 'a5-mis', type: 'unit_move', unit: 'ballistic_missile', flagIso: '643', triggerWord: 'rudal', duration: 2.3, explodeOnImpact: true, path: [[43.2, 132], [41.8, 138], [39.5, 145.5]] },
            { id: 'a5-rng', type: 'range_ring', lat: 43.1, lon: 131.9, radiusKm: 2750, color: '#ec4899', title: 'JANGKAUAN RUDAL', distanceLabel: '2.750 KM', triggerWord: 'jangkauan', duration: 1.6 },
            { id: 'a5-tok', type: 'flag_token', lat: 43.1, lon: 131.9, iso: '643', ringColor: '#ef4444', delay: 0.2 },
          ],
        },
        {
          id: 'mkm-6', title: 'Kemitraan atau Ketergantungan?', year: 'KESIMPULAN', duration: 5.0,
          narration: 'Pertanyaannya, apakah kerja sama ini akan menguntungkan kedua negara, atau justru membuat Timur Jauh Rusia makin bergantung penuh pada China?',
          cameraMotion: 'closing_fade', camera: { lat: 46.0, lon: 116.0, zoom: 2.25, pitch: 14, bearing: 0 },
          highlights: [{ iso: '643', color: '#dc2626', flagFill: true, opacity: 0.65 }, { iso: '156', color: '#ef4444', flagFill: true, opacity: 0.7 }],
          assets: [
            { id: 'a6-ru', type: 'leader_cutout', xPct: 0.28, yPct: 0.34, name: 'Moskow', iso: '643', quote: 'Kemitraan strategis tanpa batas.', silhouettePreset: 'leader_suit', delay: 0.25 },
            { id: 'a6-cn', type: 'leader_cutout', xPct: 0.72, yPct: 0.56, name: 'Beijing', iso: '156', quote: 'Jalur energi baru menuju Pasifik.', silhouettePreset: 'diplomat', delay: 0.95 },
            { id: 'a6-pp', type: 'glowing_pipeline', color: '#fbbf24', delay: 0.3, duration: 1.8, path: [[60.2, 121.8], [50.2, 127.5], [39.9, 116.4]] },
          ],
        },
      ],
    };
  }

  function docDemo() {
    const ps={iso:'275',color:'#17ef29',pin:true,opacity:.78,lat:31.96,lon:35.18,delay:.80,left:true};
    const jo={iso:'400',color:'#f8161e',pin:true,opacity:.76,lat:31.21,lon:36.29,delay:1.1};
    const label=(label,lat,lon,delay,opts={})=>({type:'map_label',lat,lon,label,delay,color:'#fff',...opts});
    const scene=(i,title,narration,duration,lat,lon,zoom,docFly,docPush,highlights,assets,opts={})=>({
      id:'lake-'+i,year:'',title,narration,duration,camera:{lat,lon,zoom,pitch:0,bearing:0},cameraMotion:'tactical_drift',docFly,docPush,
      highlights:highlights.map(a=>({...a})),assets:assets.map((a,j)=>({...a,id:'lake-'+i+'-'+j})),...opts
    });
    return {title:'Mengapa Laut Mati begitu asin?',topic:'Mengapa air Laut Mati begitu asin?',look:'doc',aspect:'9:16',mapTheme:'mkm_satellite',source:'local',
      showTopHud:false,showCaptions:true,showSafeZone:false,sfxEnabled:true,bgmEnabled:false,fps:60,captionSize:28,showEdge:false,
      scenes:[
        scene(1,'Dua sisi danau','Kenapa air Laut Mati begitu asin?',2.8,31.58,36.04,5.18,1.3,.18,[ps,jo],[label('Laut Mati',31.5,35.48,1.45,{dx:-125,dy:112,color:'#fff5c0',scale:1.05})],{cameraMotion:'orbital_dive'}),
        scene(2,'Tepi Barat dan Yordania','Lihat celah di antara Tepi Barat dan Yordania.',3.5,31.91,35.41,7.05,1.12,.2,[{...ps,pin:false,opacity:.68},{...jo,pin:false,opacity:.62}],
          [label('Tepi Barat',32.01,35.185,1.04,{rotation:-75}),label('Yordania',31.96,35.99,1.64)],{showEdge:true,edgeDelay:.72}),
        scene(3,'Muara Sungai Yordan','Dari utara, Sungai Yordan mengalir ke danau ini.',3.6,31.794,35.53,8.24,1.03,.36,[],
          [label('Sungai Yordan',31.84,35.545,.92,{dx:-166,dy:-140,scale:.92}),label('Laut Mati',31.656,35.511,2.22,{color:'#fff3be',scale:1.05})]),
        scene(4,'Cekungan tertutup','Airnya terkumpul di cekungan tanpa jalan keluar ke laut.',3.7,31.466,35.48,9.05,1.26,-.13,[],
          [label('Laut Mati',31.501,35.49,.65,{rotation:-79,scale:1.22})],{docTurn:-12}),
        scene(5,'Air menguap','Saat air menguap, garamnya tertinggal.',2.9,31.174,35.426,9.54,1.02,.17,[],
          [label('Kolam penguapan',31.146,35.424,.83,{dx:104,dy:-165,color:'#ffefb1',scale:.94})],{docTurn:6}),
        scene(6,'Garam tertinggal','Itulah sebabnya kadar garamnya begitu tinggi.',3.1,31.493,35.49,7.56,1.12,-.24,[],
          [label('Laut Mati',31.5,35.47,.84,{dx:-136,dy:-98,color:'#fff4cc',scale:1.08})],{cameraMotion:'zoom_out_reveal'})
      ]};
  }

  const state = {
    project: docDemo(),
    playTime: 1.8,
    playAnchorWallMs: 0,
    playAnchorTime: 1.8,
    isPlaying: false,
    activeSceneIdx: 0,
    manualExplore: false,
    manualCam: null,
    isRecording: false,
    isBusy: false,
    ideas: [],
    selectedIdeaIdx: 0,
    firedSfx: new Set(),
  };

  const getTotalDuration = () => state.project.scenes.reduce((s, sc) => s + Math.max(1, Number(sc.duration) || 4), 0);
  function getSceneStartTime(idx) {
    let acc = 0;
    for (let i = 0; i < Math.min(idx, state.project.scenes.length); i++) {
      acc += Math.max(1, Number(state.project.scenes[i].duration) || 4);
    }
    return acc;
  }
  function getSceneAtTime(t) {
    let acc = 0;
    for (let i = 0; i < state.project.scenes.length; i++) {
      const sc = state.project.scenes[i], d = Math.max(1, Number(sc.duration) || 4);
      if (t < acc + d || i === state.project.scenes.length - 1) return { index: i, scene: sc, localTime: Math.max(0, Math.min(d, t - acc)), duration: d };
      acc += d;
    }
    const sc = state.project.scenes[0];
    return { index: 0, scene: sc, localTime: 0, duration: Math.max(1, sc?.duration || 4) };
  }

  // =========================================================================
  // 6. PROCEDURAL WEB AUDIO SFX + BGM + RECORDABLE MASTER STREAM
  // =========================================================================
  const audioEng = {
    ctx: null, master: null, recDest: null, voiceBuf: null, voiceSrc: null, bgmGain: null, bgmOn: false,
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.9;
        this.recDest = this.ctx.createMediaStreamDestination();
        this.master.connect(this.ctx.destination);
        this.master.connect(this.recDest);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    playSfx(kind, offset=null) {
      if (!state.project.sfxEnabled) return;
      try {
        const ctx = this.ensure(), now = offset ?? (ctx.currentTime + 0.005), sr = ctx.sampleRate;
        const boosted=isDoc()&&!this.voiceBuf;
        if (kind === 'pop' || kind === 'tick') {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = kind === 'pop' ? 'sine' : 'triangle';
          o.frequency.setValueAtTime(kind === 'pop' ? 350 : 1120, now);
          o.frequency.exponentialRampToValueAtTime(kind === 'pop' ? 760 : 620, now + 0.08);
          g.gain.setValueAtTime((isDoc()?(boosted ? .135:.058):.16), now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          o.connect(g).connect(this.master); o.start(now); o.stop(now + 0.11);
        } else if (kind === 'radarPing') {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.setValueAtTime(1480, now);
          g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
          o.connect(g).connect(this.master); o.start(now); o.stop(now + 0.55);
        } else if (kind === 'whoosh' || kind === 'deepWhoosh') {
          const d = kind === 'deepWhoosh' ? 0.6 : 0.35, b = ctx.createBuffer(1, Math.floor(sr * d), sr), ch = b.getChannelData(0);
          for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
          const s = ctx.createBufferSource(); s.buffer = b;
          const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(220, now); f.frequency.exponentialRampToValueAtTime(1400, now + d * 0.45); f.frequency.exponentialRampToValueAtTime(160, now + d);
          const g = ctx.createGain(); g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime((isDoc()?(boosted ? .24:.115):.22), now + d * 0.35); g.gain.exponentialRampToValueAtTime(0.001, now + d);
          s.connect(f).connect(g).connect(this.master); s.start(now);
        } else if (kind === 'explosion' || kind === 'slam' || kind === 'boom') {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.setValueAtTime(130, now); o.frequency.exponentialRampToValueAtTime(28, now + 0.55);
          g.gain.setValueAtTime(0.34, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
          o.connect(g).connect(this.master); o.start(now); o.stop(now + 0.65);
        }
      } catch {}
    },
    setBgm(active) {
      if (!state.project.bgmEnabled && !this.bgmOn) return;
      const ctx = this.ensure();
      if (!this.bgmOn) {
        this.bgmOn = true; this.bgmGain = ctx.createGain(); this.bgmGain.gain.value = 0.0001;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 250;
        [73.42, 110.0, 146.83].forEach((fr, i) => {
          const o = ctx.createOscillator(), og = ctx.createGain();
          o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = fr; og.gain.value = i === 0 ? 0.5 : 0.15;
          o.connect(og).connect(lp); o.start();
        });
        lp.connect(this.bgmGain).connect(this.master);
      }
      if (this.bgmGain) {
        const target = active && state.project.bgmEnabled ? (this.voiceBuf ? 0.032 : 0.07) : 0.0001;
        this.bgmGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }
    },
    async decodeVoice(blob) { const ctx = this.ensure(); this.stopVoice();const bytes=await blob.arrayBuffer(); this.voiceBuf=await ctx.decodeAudioData(bytes); delete state.project.demoAudio; state.project.voiceData=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=fail;reader.readAsDataURL(blob);}); return this.voiceBuf; },
    clearVoice() { this.stopVoice(); this.voiceBuf = null; },
    voiceStartCtxTime: 0,
    voiceStartOffset: 0,
    startVoice(off) {
      this.stopVoice();
      if (!this.voiceBuf || off >= this.voiceBuf.duration - 0.05) return;
      const ctx = this.ensure(), s = ctx.createBufferSource();
      const safeOff = Math.max(0, off);
      s.buffer = this.voiceBuf; s.connect(this.master);
      this.voiceStartCtxTime = ctx.currentTime;
      this.voiceStartOffset = safeOff;
      s.onended = () => { if (this.voiceSrc === s) this.voiceSrc = null; };
      s.start(0, safeOff);
      this.voiceSrc = s;
    },
    getVoicePlayhead() {
      if (!this.voiceSrc || !this.ctx || this.ctx.state !== 'running') return null;
      return this.voiceStartOffset + Math.max(0, this.ctx.currentTime - this.voiceStartCtxTime);
    },
    stopVoice() { if (this.voiceSrc) { try { this.voiceSrc.stop(); } catch {} this.voiceSrc = null; } },
  };

  let sfxCache = [];
  function rebuildSfxCache() {
    const evs = []; let st = 0;
    state.project.scenes.forEach((sc, si) => {
      const dur = Math.max(1, Number(sc.duration) || 4);
      if (si > 0 && (!isDoc()||sc.docFly!==0)) evs.push({ t: st + 0.02, k: 'deepWhoosh' });
      if(isDoc())for(const a of sc.highlights||[])if(!state.project.scenes[si-1]?.highlights?.some(h=>h.iso===a.iso))evs.push({t:st+resolveAssetDelay(sc,a),k:'tick'});
      if(isDoc())artSfx(sc,evs,st);
      (sc.assets || []).forEach((a) => {
        const d = resolveAssetDelay(sc, a), at = st + d;
        if (['pictogram', 'flagpole', 'flag_token', 'map_label', 'leader_cutout', 'hud_line_chart'].includes(a.type)) evs.push({ t: at, k: 'pop' });
        else if (a.type === 'population_cluster' || a.type === 'ship_jam') evs.push({ t: at, k: 'tick' });
        else if (a.type === 'strike_event') evs.push({ t: at + 0.48, k: 'boom' });
        else if (a.type === 'range_ring') evs.push({ t: at, k: 'radarPing' });
        else if (['glowing_pipeline', 'tapered_arrow', 'border_trace'].includes(a.type)) evs.push({ t: at, k: 'whoosh' });
        else if (['hook_banner', 'callout_stat'].includes(a.type)) evs.push({ t: at, k: 'slam' });
        else if (a.type === 'explosion') evs.push({ t: at, k: 'explosion' });
        else if (a.type === 'unit_move') {
          evs.push({ t: at, k: 'whoosh' });
          if (MISSILE_UNITS.has(a.unit) && a.explodeOnImpact !== false) evs.push({ t: at + getEffectiveMoveDuration(sc, a, d), k: 'explosion' });
        }
      });
      st += dur;
    });
    sfxCache = evs;
  }

  // =========================================================================
  // 7. 2-STAGE AI AUTO-DIRECTOR (VALIDATED API KEY + UNIVERSAL NORMALIZER)
  // =========================================================================
  const getCanvasOrUserKey = () => getActiveApiKey();
  function setAiBusy(flag) {
    state.isBusy = flag;
    ['aiArtAll','aiArtOne','repairStory','openDraft','newDoc','btnGenIdeas', 'btnGenScript', 'btnGenVoice', 'btnSyncWhisper', 'btnBuildScenes', 'btnBuildCurrentScene', 'btnRebuildActiveScene', 'btnAutoFull'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = flag;
    });
    document.querySelectorAll('.btn-build-one').forEach((b) => { b.disabled = flag; });
  }
  function parseLooseJSON(raw) {
    const cl = String(raw || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim().replace(/,\s*([}\]])/g, '$1');
    try { return JSON.parse(cl); } catch {}
    const s = Math.min(...[cl.indexOf('{'), cl.indexOf('[')].filter((i) => i >= 0));
    const e = Math.max(cl.lastIndexOf('}'), cl.lastIndexOf(']'));
    if (s >= 0 && e > s) { try { return JSON.parse(cl.slice(s, e + 1)); } catch {} }
    const sp = cl.indexOf('"scenes"');
    if (sp !== -1) {
      const bp = cl.indexOf('[', sp);
      if (bp !== -1) {
        const rec = []; let dep = 0, inS = false, esc = false, os = -1;
        for (let i = bp + 1; i < cl.length; i++) {
          const ch = cl[i];
          if (inS) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inS = false; continue; }
          if (ch === '"') { inS = true; continue; }
          if (ch === '{') { if (dep === 0) os = i; dep++; }
          else if (ch === '}') { dep--; if (dep === 0 && os !== -1) { try { rec.push(JSON.parse(cl.slice(os, i + 1))); } catch {} os = -1; } }
        }
        if (rec.length) return { scenes: rec };
      }
    }
    throw new Error('Respons AI bukan JSON valid. Coba ulangi.');
  }
  // Gemini model discovery. Keep text and speech capabilities separate.
  const GEM_API='https://generativelanguage.googleapis.com/v1beta/models';
  // [Adaptasi Canvas CDN] Default = model yang masih aktif di runtime Gemini
  // Canvas (model lama sudah dipensiunkan). Model lama tetap jadi cadangan
  // berikutnya dan tetap bisa dipilih manual lewat Cek model bila katalog
  // menyediakannya.
  const gemDefaults={
    text:['gemini-2.5-flash-preview-09-2025','gemini-3.5-flash-lite','gemini-3.8-flash','gemini-flash-latest','gemini-flash-lite-latest'],
    tts:['gemini-2.5-flash-preview-tts','gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'],
    image:['imagen-4.0-generate-001'],
    edit:['gemini-2.5-flash-image-preview']
  };
  let gemCache=null;
  function modelType(value){
    // [Adaptasi Canvas CDN] Model default aktif Canvas selalu dikenali,
    // termasuk imagen (bikin gambar) dan Nano Banana (edit/referensi).
    if(value===gemDefaults.image[0]||/^imagen-[a-z0-9][a-z0-9._-]*$/i.test(value))return 'image';
    if(value===gemDefaults.edit[0])return 'edit';
    if(value===gemDefaults.text[0])return 'text';
    if(value===gemDefaults.tts[0])return 'tts';
    if(!/^gemini-[a-z0-9][a-z0-9._-]*$/i.test(value)||/^gemini-(?:1[.-]|2\.0(?:-|$))/.test(value))return '';

    if(/(?:^|-)tts(?:-|$)/.test(value))return 'tts';
    if(/image|embedding|live|robotics|computer-use|deep-research|audio|vision|video|research|agent|customtools|tool-use|exp-|exp$/.test(value))return '';
    return /(?:^|-)(?:flash|pro|hydrogen|neon|carbon)(?:-|$)/.test(value)?'text':'';
  }
  function modelSetting(id,type){
    const clean=String(id||'').trim().toLowerCase().replace(/^models\//,'');
    return modelType(clean)===type?clean:'auto';
  }
  function rankModels(ids,type){
    const order=gemDefaults[type];
    const rank=m=>{
      const fixed=order.indexOf(m);
      if(fixed>=0)return fixed;
      if(/(?:^|-)pro(?:-|$)|-carbon|-neon/.test(m))return 40;
      if(/-preview|-experimental/.test(m))return 30;
      if(/^gemini-2\./.test(m))return 22;
      return /-lite/.test(m)?10:12;
    };
    return [...new Set(ids)].filter(m=>modelType(m)===type).sort((a,b)=>rank(a)-rank(b)||b.localeCompare(a,'en',{numeric:true}));
  }
  function gemError(code,where,detail,key){
    let safe=String(detail||'').replace(/\s+/g,' ').trim();
    if(key)safe=safe.split(key).join('[disembunyikan]');
    safe=safe.replace(/AIza[\w-]{15,}/g,'[disembunyikan]').slice(0,230);
    const note=code===429?'Kuota atau batas permintaan tercapai. Periksa kuota di AI Studio.':
      code===401||/api[_ ]?key.*(invalid|expired|not valid)/i.test(safe)?'Periksa kunci Gemini di menu API.':
      code===403?'Akses ditolak. Periksa izin proyek dan pembatasan kunci.':
      code===404?'Model atau alamat API tidak tersedia.':
      code===400?'Permintaan ditolak oleh Gemini.':
      code>=500?'Layanan Gemini sedang bermasalah. Coba lagi nanti.':'Permintaan Gemini gagal.';
    return Object.assign(new Error(where+' · HTTP '+code+'. '+note+(safe?' '+safe:'')),{status:code});
  }
  async function gemFetch(url,key,where,body){
    const headers={};if(key)headers['x-goog-api-key']=key;
    // [Adaptasi Canvas CDN] Tanpa user key, pakai pola aplikasi Gemini Canvas:
    // parameter ?key= kosong (apiKey = "") agar runtime Canvas menyuntikkan key-nya.
    if(!key)url+=((url.includes('?')?'&':'?')+'key='+apiKey);
    if(body)headers['Content-Type']='application/json';
    for(let n=0;n<2;n++){
      const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),body?150000:15000);
      try{
        const res=await fetch(url,{method:body?'POST':'GET',headers,body,signal:ctrl.signal,cache:'no-store'});
        if(!n&&[500,502,503,504].includes(res.status)){await delayMs(900);continue;}
        const response=await res.json().catch(()=>null);
        if(!res.ok)throw gemError(res.status,where,response?.error?.message,key);
        if(!response)throw Error('Gemini tidak mengirim JSON yang dapat dibaca.');
        return response;
      }catch(e){
        if(e.name==='AbortError')throw Error('Waktu tunggu Gemini habis. Periksa koneksi dan coba lagi.');
        if(e instanceof TypeError)throw Error('Tidak dapat terhubung ke Gemini. Periksa koneksi dan akses browser ke Google API.');
        throw e;
      }finally{clearTimeout(timer);}
    }
  }
  async function listGemini(key,force=false){
    // [Adaptasi Canvas CDN] Key kosong tidak lagi ditolak: katalog dicoba lewat
    // pola ?key= Canvas; pemanggil jatuh ke gemDefaults bila katalog gagal.
    if(!force&&gemCache?.key===key&&gemCache.expires>Date.now())return gemCache;
    const ids=[],seen=new Set();let token='';
    do{
      const url=new URL(GEM_API);url.searchParams.set('pageSize','1000');
      if(token)url.searchParams.set('pageToken',token);
      const result=await gemFetch(url.toString(),key,'Daftar model');
      for(const model of result.models||[]){
        if(!model?.supportedGenerationMethods?.some(m=>m==='generateContent'||m==='predict'))continue; // [Adaptasi Canvas CDN] imagen memakai :predict
        const id=String(model.name||'').replace(/^models\//,'');
        if(modelType(id))ids.push(id);
      }
      token=result.nextPageToken||'';
      if(token&&seen.has(token))throw Error('Daftar model tidak lengkap. Ulangi pemeriksaan.');
      seen.add(token);
    }while(token);
    // Prioritize discovered models. Preserve the built-in Canvas route without a user key.


    const withDefaults=type=>[...new Set([...(key?[]:[gemDefaults[type][0]]),...rankModels(ids,type),...gemDefaults[type]])];
    const data={key,expires:Date.now()+600000,text:withDefaults('text'),tts:withDefaults('tts'),image:withDefaults('image'),edit:withDefaults('edit'),missing:new Set(),last:{}};
    gemCache=data;return data;
  }
  function autoGemModels(catalog,type){


    const pool=[...new Set([...(catalog[type]||[]),...(gemDefaults[type]||[])])];
    const ids=pool.filter(m=>!catalog.missing.has(m)&&!/(?:^|-)pro(?:-|$)|-carbon|-neon/.test(m));
    const last=catalog.last[type];
    if(last&&ids.includes(last))return [last,...ids.filter(m=>m!==last)];
    return ids;
  }
  async function gemGenerate(key,type,request){
    // [Adaptasi Canvas CDN] Gerbang file: dihapus; tanpa user key panggilan tetap
    // dilakukan dengan pola ?key= kosong khas Gemini Canvas.
    const setting=modelSetting(type==='text'?apiSettings.textModel:apiSettings.ttsModel,type);
    let catalog;
    try{catalog=await listGemini(key);}
    catch(err){
      // [Adaptasi Canvas CDN] Tanpa user key, kegagalan katalog apa pun jatuh ke
      // gemDefaults; dengan user key perilaku lama dipertahankan.
      if(key&&err.status!==404&&!(err.status>=500))throw err;
    }
    // A proxy may only implement generateContent, without the model catalog.
    if(!catalog)catalog={...gemDefaults,missing:new Set(),last:{}};
    const body=JSON.stringify(request), attempted=[];
    const manual=setting!=='auto';
    const options=manual?[setting]:autoGemModels(catalog,type);
    if(!options.length){
      if(gemCache===catalog)gemCache=null;
      throw Error('Tidak ada model '+(type==='tts'?'suara':'teks')+' otomatis yang tersedia. Buka API → Cek model dan pilih model yang sesuai.');
    }
    for(const id of options.slice(0,5)){
      try{
        const result=await gemFetch(GEM_API+'/'+encodeURIComponent(id)+':generateContent',key,id,body);
        catalog.last[type]=id;
        const candidate=result.candidates?.[0],reason=result.promptFeedback?.blockReason||candidate?.finishReason;
        if(reason==='MAX_TOKENS')throw Error(id+' mencapai batas keluaran. Persingkat naskah atau bagi adegannya.');
        const parts=(candidate?.content?.parts||[]).filter(p=>!p.thought);
        if(!parts.length)throw Error(id+' tidak memberikan hasil'+(reason?' ('+reason+')':'')+'.');
        return parts;
      }catch(e){
        if(e.status!==404)throw e;
        catalog.missing.add(id);attempted.push(id);
        if(manual){gemCache=null;throw Error(id+' · HTTP 404. Pilih Otomatis pada menu API lalu simpan dan coba lagi.');}
      }
    }
    if(gemCache===catalog)gemCache=null;
    throw Error('HTTP 404. Model yang dicoba tidak tersedia untuk kunci ini ('+attempted.join(', ')+'). Periksa API → Cek model.');
  }
  async function callGeminiJSON(promptText,key,wavB64){
    const parts=[];
    if(wavB64)parts.push({inlineData:{mimeType:'audio/wav',data:wavB64}});
    parts.push({text:promptText});
    const reply=await gemGenerate(key,'text',{contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:16384}});
    const answer=reply.map(item=>item.text||'').join('');
    if(!answer.trim())throw Error('Model teks tidak mengembalikan jawaban.');
    return parseLooseJSON(answer);
  }
  async function synthesizeFullVoiceTts(fullText,key){
    const voiceName=apiSettings.ttsVoice||'Puck';
    const reply=await gemGenerate(key,'tts',{contents:[{role:'user',parts:[{text:fullText}]}],
      generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName}}}}});
    const sound=reply.find(p=>p.inlineData?.data)?.inlineData;
    if(!sound)throw Error('Gemini tidak mengirim audio. Cek pilihan model suara di menu API.');
    return sound;
  }
  // [Adaptasi Canvas CDN] Bikin gambar dari teks (imagen, endpoint :predict
  // dengan instances/parameters) dan edit foto/gambar dari referensi
  // (Nano Banana, generateContent dengan responseModalities IMAGE).
  // Default-nya gemDefaults.image / gemDefaults.edit; key kosong memakai
  // pola ?key= Canvas lewat gemFetch, key user memakai header seperti biasa.
  async function gemGenerateImage(promptText,key,modelId){
    const id=modelId||gemDefaults.image[0];
    const result=await gemFetch(GEM_API+'/'+encodeURIComponent(id)+':predict',key,id,
      JSON.stringify({instances:[{prompt:promptText}],parameters:{sampleCount:1}}));
    const pred=result.predictions?.[0];
    const data=pred?.bytesBase64Encoded||pred?.image?.bytesBase64Encoded;
    if(!data)throw Error(id+' tidak mengirim gambar.');
    return {mimeType:pred.mimeType||'image/png',data};
  }
  async function gemEditImage(promptText,refImage,key,modelId){
    const id=modelId||gemDefaults.edit[0];
    const parts=[];
    if(refImage?.data)parts.push({inlineData:{mimeType:refImage.mimeType||'image/png',data:refImage.data}});
    parts.push({text:promptText});
    const result=await gemFetch(GEM_API+'/'+encodeURIComponent(id)+':generateContent',key,id,
      JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseModalities:['IMAGE']}}));
    const part=(result.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData?.data);
    if(!part)throw Error(id+' tidak mengirim gambar hasil edit.');
    return part.inlineData;
  }
  window.GeoStoryGeminiModels={defaults:gemDefaults,generateImage:gemGenerateImage,editImage:gemEditImage};






































  function pcm16ToWav(b64, sr = 24000) {
    const bin = atob(b64), len = bin.length, buf = new ArrayBuffer(44 + len), v = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + len, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, len, true);
    const out = new Uint8Array(buf, 44);
    for (let i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: 'audio/wav' });
  }
  function estimateSpokenWeight(word) {
    const raw = String(word || '').trim();
    if (!raw) return 1;
    let w = 0;
    const digits = raw.match(/\d+/g);
    if (digits) {
      for (const d of digits) {
        if (d.length >= 4) w += 11.5; // e.g. 2026 / 2750 -> "dua ribu tujuh ratus lima puluh"
        else if (d.length === 3) w += 7.5; // e.g. 200 / 110 -> "seratus sepuluh"
        else if (d.length === 2) w += 4.8;
        else w += 2.4;
      }
    }
    if (/%/.test(raw)) w += 3.2; // "persen"
    if (/[$€¥₽]|usd|idr/i.test(raw)) w += 3.4;
    if (/\bkm\b|m³|m3/i.test(raw)) w += 5.0; // "kilometer" / "meter kubik"
    const letters = raw.replace(/[^a-zA-Z]/g, '');
    if (letters) {
      if (letters.length >= 2 && letters.length <= 5 && letters === letters.toUpperCase()) {
        w += letters.length * 2.2; // acronym spelled out (AS, PBB, NATO, UEA)
      } else {
        const vowels = (letters.match(/[aiueoAIUEO]+/g) || []).length;
        w += Math.max(1.6, vowels * 1.75 + letters.length * 0.18);
      }
    }
    if (/[.,;:!?—–-]$/.test(raw)) w += /[.!?]$/.test(raw) ? 4.2 : 2.4;
    return Math.max(1.8, w);
  }
  function estimateSceneSpeechWeight(narration) {
    const words = String(narration || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 8;
    return words.reduce((sum, wd) => sum + estimateSpokenWeight(wd), 0) + 3.5;
  }
  function alignVoiceDsp(buf) {
    const tot = buf.duration, ch = buf.getChannelData(0), sr = buf.sampleRate, wl = Math.floor(sr * 0.03), en = [];
    for (let i = 0; i < ch.length; i += wl) {
      let s = 0, e = Math.min(ch.length, i + wl);
      for (let j = i; j < e; j++) s += ch[j] * ch[j];
      en.push(Math.sqrt(s / Math.max(1, e - i)));
    }
    const sortedEn = en.slice().sort((a, b) => a - b);
    const silenceThresh = Math.max(0.012, Math.min(0.032, (sortedEn[Math.floor(sortedEn.length * 0.22)] || 0.015) * 1.35));
    const pauses = []; let inp = false, ps = 0;
    en.forEach((v, i) => {
      const t = i * 0.03;
      if (v < silenceThresh) { if (!inp) { inp = true; ps = t; } }
      else if (inp) { const len = t - ps; if (len >= 0.16) pauses.push({ mid: (ps + t) * 0.5, len }); inp = false; }
    });
    const wcs = state.project.scenes.map((s) => estimateSceneSpeechWeight(s.narration));
    const tw = wcs.reduce((a, b) => a + b, 0) || 1, cuts = [0]; let aw = 0;
    for (let i = 0; i < wcs.length - 1; i++) {
      aw += wcs[i];
      const idl = (aw / tw) * tot;
      const minCut = cuts[cuts.length - 1] + Math.max(2.0, (wcs[i] / tw) * tot * 0.55);
      const maxCut = tot - Math.max(2.0, ((tw - aw) / tw) * tot * 0.55);
      let best = Math.max(minCut, Math.min(maxCut, idl)), bestScore = Infinity;
      for (const p of pauses) {
        if (p.mid < minCut || p.mid > maxCut) continue;
        const df = Math.abs(p.mid - idl);
        if (df < 2.2) {
          const score = df - Math.min(0.55, p.len) * 0.9; // strongly prefer real sentence pauses
          if (score < bestScore) { bestScore = score; best = p.mid; }
        }
      }
      cuts.push(best);
    }
    cuts.push(tot);
    state.project.scenes.forEach((sc, i) => {
      sc.duration = Math.max(2.2, +(cuts[i + 1] - cuts[i]).toFixed(2));
      sc.wordTimings = null;
      if (!isDoc() && typeof autoChoreographScene === 'function' && sc.assets?.length) autoChoreographScene(sc, true);
    });
    rebuildSfxCache();
  }

  // --- Whisper word-timing presisi: batas scene & timing per kata mengikuti suara asli ---
  let whisperPipePromise = null;
  async function loadWhisperPipe(onStatus) {
    if (!whisperPipePromise) {
      whisperPipePromise = (async () => {
        onStatus('Memuat Whisper (sekali unduh model ±80 MB, lalu tersimpan di cache browser)...');
        const tf = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/dist/transformers.min.js');
        if (tf?.env?.backends?.onnx) tf.env.backends.onnx.logLevel = 'error';
        const useGpu = Boolean(navigator.gpu);
        return tf.pipeline('automatic-speech-recognition', 'onnx-community/whisper-base_timestamped', {
          device: useGpu ? 'webgpu' : 'wasm',
          dtype: useGpu ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8',
          session_options: { logSeverityLevel: 3 },
          progress_callback: (p) => {
            if (p.status === 'progress' && p.file) onStatus(`Mengunduh model Whisper: ${p.file} ${Math.round(p.progress || 0)}%`);
          },
        });
      })();
    }
    return whisperPipePromise;
  }
  async function resample16kMono(buf) {
    const len = Math.ceil(buf.duration * 16000);
    const off = new OfflineAudioContext(1, len, 16000);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const rendered = await off.startRendering();
    return rendered.getChannelData(0);
  }
  const normWord = (w) => String(w || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function matchWordsToScript(scriptWords, heard) {
    const n = scriptWords.length, m = heard.length;
    if (!n || !m) return null;
    const sim = (a, b) => {
      if (!a || !b) return 0;
      if (a === b) return 2;
      if (a.startsWith(b) || b.startsWith(a)) return 1.2;
      let same = 0; const L = Math.min(a.length, b.length);
      for (let k = 0; k < L; k++) if (a[k] === b[k]) same++;
      return same / Math.max(a.length, b.length) > 0.6 ? 0.8 : -0.5;
    };
    const dp = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
    for (let i = 1; i <= n; i++) dp[i][0] = dp[i - 1][0] - 1;
    for (let j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] - 1;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      dp[i][j] = Math.max(dp[i - 1][j - 1] + sim(normWord(scriptWords[i - 1]), normWord(heard[j - 1].text)),
        dp[i - 1][j] - 1, dp[i][j - 1] - 1);
    }
    const pairs = new Array(n).fill(-1);
    let i = n, j = m;
    while (i > 0 && j > 0) {
      const s = sim(normWord(scriptWords[i - 1]), normWord(heard[j - 1].text));
      if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + s)) < 1e-4) { pairs[i - 1] = j - 1; i--; j--; }
      else if (Math.abs(dp[i][j] - (dp[i - 1][j] - 1)) < 1e-4) i--;
      else j--;
    }
    const times = scriptWords.map((w, k) => {
      const h = pairs[k] >= 0 ? heard[pairs[k]] : null;
      return h ? { word: w, start: h.timestamp[0], end: h.timestamp[1] ?? h.timestamp[0] + 0.3 } : null;
    });
    for (let k = 0; k < n; k++) {
      if (times[k]) continue;
      let prev = k - 1; while (prev >= 0 && !times[prev]) prev--;
      let next = k + 1; while (next < n && !times[next]) next++;
      const t0 = prev >= 0 ? times[prev].end : 0;
      const t1 = next < n ? times[next].start : t0 + 0.4 * (k - prev);
      const frac = (k - prev) / Math.max(1, next - prev);
      const start = t0 + (t1 - t0) * frac;
      times[k] = { word: scriptWords[k], start, end: start + Math.max(0.15, (t1 - t0) / Math.max(1, next - prev)) };
    }
    for (let k = 1; k < n; k++) {
      if (times[k].start < times[k - 1].start) times[k].start = times[k - 1].start;
      if (times[k].end < times[k].start + 0.08) times[k].end = times[k].start + 0.08;
    }
    return times;
  }
  async function syncWhisperTimings(buf) {
    const onStatus = (msg) => { try { logEl.textContent = msg; } catch (e) {} };
    try {
      const scenes = state.project.scenes || [];
      const scriptWords = [];
      const sceneWordCounts = scenes.map((sc) => {
        const ws = (sc.narration || '').trim().split(/\s+/).filter(Boolean);
        scriptWords.push(...ws);
        return ws.length;
      });
      if (!scriptWords.length) return false;
      const pipe = await loadWhisperPipe(onStatus);
      onStatus('Whisper mendengarkan voiceover untuk timing kata & batas scene presisi...');
      const audio = await resample16kMono(buf);
      const out = await pipe(audio, {
        language: 'indonesian', task: 'transcribe',
        return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5,
      });
      const heard = (out.chunks || []).filter((c) => c.timestamp && c.timestamp[0] != null);
      const times = matchWordsToScript(scriptWords, heard);
      if (!times) throw new Error('hasil Whisper kosong');

      // Hitung batas scene PERSIS dari jeda kata Whisper asli (bukan estimasi!)
      const totalDur = buf.duration;
      const slices = [];
      let cursor = 0;
      sceneWordCounts.forEach((cnt) => {
        slices.push(times.slice(cursor, cursor + cnt));
        cursor += cnt;
      });
      const cuts = [0];
      for (let si = 0; si < scenes.length - 1; si++) {
        const curSlice = slices[si], nextSlice = slices[si + 1];
        const prevEnd = curSlice.length ? curSlice[curSlice.length - 1].end : cuts[cuts.length - 1] + 2;
        const nextStart = nextSlice.length ? nextSlice[0].start : prevEnd + 0.2;
        const mid = Math.max(cuts[cuts.length - 1] + 1.2, Math.min(totalDur - 1.0, (prevEnd + nextStart) * 0.5));
        cuts.push(mid);
      }
      cuts.push(totalDur);

      scenes.forEach((sc, si) => {
        const s0 = cuts[si], s1 = cuts[si + 1];
        const dur = Math.max(1.2, +(s1 - s0).toFixed(2));
        sc.duration = dur;
        const slice = slices[si];
        if (slice.length) {
          sc.wordTimings = slice.map((t) => ({
            word: t.word,
            start: +Math.max(0, Math.min(dur - 0.06, t.start - s0)).toFixed(2),
            end: +Math.max(0.08, Math.min(dur, t.end - s0)).toFixed(2),
          }));
          sc.audioAnalyzed = 'whisper';
        }
        if (!isDoc() && sc.assets?.length) autoChoreographScene(sc, true);
      });
      rebuildSfxCache();
      renderScriptList(); renderTimeline(); syncEditor();
      onStatus(`✓ Whisper presisi selesai (${heard.length} kata)! Batas scene & timing per kata kini mengikuti suara asli.`);
      showToast(`✓ Timing Whisper presisi (${heard.length} kata) aktif!`);
      return true;
    } catch (err) {
      console.warn('Whisper sync gagal, pakai fallback:', err);
      onStatus('Whisper tidak tersedia di browser ini — memakai timing DSP/AI.');
      return false;
    }
  }

  // Fuzzy Resolvers + Universal AI Asset Normalizer + Zero-Empty-Scene Enricher
  const COUNTRY_ALIASES = [
    ['korea selatan','410'],['south korea','410'],['korea utara','408'],['north korea','408'],
    ['arab saudi','682'],['saudi arabia','682'],['saudi','682'],['uni emirat arab','784'],['uea','784'],
    ['amerika serikat','840'],['united states','840'],['amerika','840'],['usa','840'],['washington','840'],
    ['afrika selatan','710'],['sudan selatan','728'],['timor leste','626'],['selandia baru','554'],['papua nugini','598'],
    ['republik dominika','214'],['guinea khatulistiwa','226'],['guinea-bissau','624'],['afrika tengah','140'],
    ['rusia','643'],['russia','643'],['moskow','643'],['siberia','643'],['china','156'],['tiongkok','156'],['beijing','156'],
    ['jepang','392'],['japan','392'],['tokyo','392'],['indonesia','360'],['nusantara','360'],
    ['iran','364'],['teheran','364'],['tehran','364'],['israel','376'],['palestina','275'],['ukraina','804'],['ukraine','804'],
    ['taiwan','158'],['india','356'],['pakistan','586'],['turki','792'],['turkey','792'],
    ['jerman','276'],['germany','276'],['prancis','250'],['france','250'],['inggris','826'],['britania','826'],
    ['australia','036'],['malaysia','458'],['singapura','702'],['vietnam','704'],['filipina','608'],
    ['mesir','818'],['egypt','818'],['suriah','760'],['irak','368'],['yaman','887'],['qatar','634'],
    ['rumania','642'],['romania','642'],['polandia','616'],['somalia','706'],['kanada','124'],['brasil','076']
  ];
  const escRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const COUNTRY_WORD_PATTERNS = (() => {
    const map = new Map();
    for (const [kw, iso] of COUNTRY_ALIASES) map.set(kw.toLowerCase(), iso);
    for (const [iso, , nm] of RAW_COUNTRIES) {
      const low = nm.toLowerCase();
      if (!map.has(low)) map.set(low, iso);
    }
    return [...map.entries()]
      .sort((a, b) => b[0].length - a[0].length)
      .map(([kw, iso]) => ({ kw, iso, rx: new RegExp(`(^|[^a-z0-9])${escRx(kw)}($|[^a-z0-9])`, 'i') }));
  })();
  function resolveCountryIsoSmart(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    if (/^[a-zA-Z]{2}$/.test(trimmed) || /^\d{1,3}$/.test(trimmed)) {
      const d = normalizeIso(trimmed);
      if (d && COUNTRY_BY_ISO[d]) return d;
    }
    const low = trimmed.toLowerCase();
    // Do not misclassify oceans/seas like "Samudra Hindia" or "Laut China Selatan" as a sovereign country ISO
    if (/^(samudra|laut|selat|teluk|terusan|sungai|danau)\b/.test(low)) return '';
    for (const item of COUNTRY_WORD_PATTERNS) {
      if (item.rx.test(low)) return item.iso;
    }
    return '';
  }
  const detectCountriesFromText = (t) => {
    const orig = String(t || '');
    // Mask geographic waterbody names first so "Laut China Selatan" or "Samudra Hindia" don't false-trigger highlight countries
    const cleaned = orig.replace(/\b(samudra\s+hindia|laut\s+china\s+selatan|laut\s+china\s+timur|laut\s+jepang|laut\s+arab|teluk\s+persia|teluk\s+meksiko|teluk\s+benggala)\b/gi, ' ');
    const out = [];
    for (const item of COUNTRY_WORD_PATTERNS) {
      if (item.kw.length < 4 && item.kw !== 'usa' && item.kw !== 'uea') continue;
      if (item.rx.test(cleaned) && !out.includes(item.iso)) out.push(item.iso);
      if (out.length >= 3) break;
    }
    return out;
  };
  const VALID_PIC = new Set(PICTOGRAM_LIST.map((x) => x[0]));
  function resolveFuzzyIcon(raw) {
    const s = String(raw || '').toLowerCase().trim(); if (VALID_PIC.has(s)) return s;
    if (/rempah|pala|cengkeh|cengkih|lada|spice|clove|nutmeg|kayu.?manis/.test(s)) return 'spice_clove';
    if (/masjid|mosque|kesultanan|sultan|istana/.test(s)) return 'mosque_dome';
    if (/islam|muslim|syariah|dakwah|ulama|bulan.?bintang|crescent|konversi/.test(s)) return 'islam_crescent';
    if (/hindu|buddha|candi|stupa|pura|majapahit|sriwijaya|tradisional/.test(s)) return 'hindu_temple';
    if (/hukum|undang|kanun|legitimasi|fatwa|piagam|scroll|diploma/.test(s)) return 'scroll_law';
    if (/meriam|cannon|artileri|portugis|kolonial|voc/.test(s)) return 'cannon_artillery';
    if (/benteng|fort|castle|kubu/.test(s)) return 'fortress_castle';
    if (/mongol|kavaleri|prajurit|pasukan.?kuno|tentara.?bayaran|ekspedisi|invasi/.test(s)) return 'cavalry_mongol';
    if (/kompas|astrolab|navigasi|pelayaran|jelajah/.test(s)) return 'compass_nav';
    if (/monopoli|kas|pajak|bea|harta|peti|kemakmuran|pedagang/.test(s)) return 'treasure_chest';
    if (/raja|ratu|mahkota|penguasa|kerajaan|monarki|dinasti/.test(s)) return 'crown_power';
    if (/catur|strategi|cerdas|taktik/.test(s)) return 'chess_piece';
    if (/aliansi|koalisi|mitra|sekutu|damai/.test(s)) return 'handshake';
    if (/perisai|perlindungan|keamanan/.test(s)) return 'shield_defense';
    if (/oil|minyak|barel|petrol/.test(s)) return 'oil_barrel';
    if (/gas|lng|pipa|pipe/.test(s)) return 'gas_cylinder';
    if (/coal|batu\s?bara/.test(s)) return 'coal_cart';
    if (/wood|timber|kayu|hutan/.test(s)) return 'timber_logs';
    if (/mineral|crystal|rare|tambang/.test(s)) return 'mineral_crystal';
    if (/gold|emas/.test(s)) return 'gold_bars';
    if (/money|usd|dolar|uang|ekonomi|dompet|bank|diskon|sanksi|trade|dagang/.test(s)) return 'money_usd';
    if (/cargo|container|port|pelabuhan|ekspor|impor/.test(s)) return 'cargo_ship';
    if (/factory|pabrik|industr/.test(s)) return 'factory';
    if (/chip|semi|tech/.test(s)) return 'microchip';
    if (/wheat|gandum|pangan/.test(s)) return 'wheat';
    if (/power|listrik|energi/.test(s)) return 'power_bolt';
    if (/nuke|nuclear|nuklir/.test(s)) return 'nuclear_warhead';
    if (/missile|rudal|rocket/.test(s)) return 'missile_battery';
    if (/jet|plane|pesawat/.test(s)) return 'fighter_jet';
    if (/carrier|induk/.test(s)) return 'aircraft_carrier';
    if (/sub|selam/.test(s)) return 'nuclear_sub';
    if (/ship|warship|kapal|navy|laut/.test(s)) return 'warship_modern';
    if (/tank|armor/.test(s)) return 'tank_modern';
    if (/radar|defense/.test(s)) return 'radar_dish';
    if (/soldier|army|tentara|pasukan|militer/.test(s)) return 'soldier_helmet';
    if (/drone|uav/.test(s)) return 'drone_uav';
    if (/base|pangkalan/.test(s)) return 'base_star';
    if (/human|people|pop|manusia|penduduk/.test(s)) return 'human_silhouette';
    if (/capitol|gov|pemerintah|politik/.test(s)) return 'capitol_building';
    if (/treaty|pact|pakta|perjanjian/.test(s)) return 'treaty_doc';
    if (/protest|demo/.test(s)) return 'protest_fist';
    if (/gear|cyber|sistem/.test(s)) return 'cyber_gears';
    if (/satelit|satellite|space|antariksa/.test(s)) return 'satellite';
    if (/air.?def|sam|patriot|s-400|iron.?dome|pertahanan/.test(s)) return 'air_defense';
    if (/naval|pangkalan.?laut/.test(s)) return 'naval_base';
    if (/air.?base|bandara|landasan|pangkalan.?udara/.test(s)) return 'air_base';
    if (/rig|lepas.?pantai|anjungan/.test(s)) return 'oil_rig';
    if (/reaktor|pltn|reactor|uranium/.test(s)) return 'nuclear_plant';
    if (/cable|kabel|internet|fiber/.test(s)) return 'submarine_cable';
    if (/bank|devisa|vault|emas|cadangan/.test(s)) return 'bank_vault';
    if (/sanction|sanksi|blokade|embargo/.test(s)) return 'sanction_lock';
    if (/refugee|pengungsi|krisis/.test(s)) return 'refugee_camp';
    if (/dam|bendungan|air|water/.test(s)) return 'water_dam';
    if (/anchor|jangkar/.test(s)) return 'anchor_port';
    return 'money_usd';
  }
  const VALID_UNIT = new Set(['aircraft_carrier', 'nuclear_sub', 'fighter_jet', 'stealth_bomber', 'attack_drone', 'drone_swarm', 'awacs_plane', 'transport_plane', 'ballistic_missile', 'cruise_missile', 'hypersonic_missile', 'cargo_ship', 'oil_tanker', 'amphibious_ship', 'freight_train', 'tank_modern', 'military_convoy', 'warship_modern', 'helicopter', 'sailing_ship']);
  function resolveFuzzyUnit(raw) {
    const s = String(raw || '').toLowerCase(); if (VALID_UNIT.has(s)) return s;
    if (/hyper|hipersonik/.test(s)) return 'hypersonic_missile';
    if (/cruise|jelajah|tomahawk/.test(s)) return 'cruise_missile';
    if (/awacs|radar.?plane/.test(s)) return 'awacs_plane';
    if (/transport|angkut|c-130|c-17/.test(s)) return 'transport_plane';
    if (/amfibi|amphib|lpd|lst/.test(s)) return 'amphibious_ship';
    if (/swarm|kawanan/.test(s)) return 'drone_swarm';
    if (/convoy|konvoi/.test(s)) return 'military_convoy';
    if (/missile|rudal|rocket/.test(s)) return 'ballistic_missile';
    if (/bomber|siluman|b-2|stealth/.test(s)) return 'stealth_bomber';
    if (/drone|uav|shahed|kamikaze/.test(s)) return 'attack_drone';
    if (/heli|chopper/.test(s)) return 'helicopter';
    if (/tanker|minyak/.test(s)) return 'oil_tanker';
    if (/train|kereta|rel/.test(s)) return 'freight_train';
    if (/carrier|induk/.test(s)) return 'aircraft_carrier';
    if (/sub|selam/.test(s)) return 'nuclear_sub';
    if (/jet|plane|pesawat/.test(s)) return 'fighter_jet';
    if (/cargo|container|dagang/.test(s)) return 'cargo_ship';
    if (/tank/.test(s)) return 'tank_modern';
    if (/sail|layar/.test(s)) return 'sailing_ship';
    return 'warship_modern';
  }
  // Strategic geopolitical hubs, capitals, straits & hotspots for accurate AI coordinate grounding
  const STRATEGIC_PLACES = {
    // Kota & Ibu Kota Utama
    'moskow': [55.75, 37.62], 'moscow': [55.75, 37.62], 'st petersburg': [59.93, 30.33], 'beijing': [39.90, 116.40],
    'shanghai': [31.23, 121.47], 'hong kong': [22.32, 114.17], 'shenzhen': [22.54, 114.06], 'vladivostok': [43.12, 131.88],
    'khabarovsk': [48.48, 135.08], 'siberia': [60.00, 105.00], 'timur jauh rusia': [53.50, 132.00], 'kamchatka': [53.02, 158.65],
    'kaliningrad': [54.71, 20.51], 'sevastopol': [44.62, 33.52], 'kyiv': [50.45, 30.52], 'kiev': [50.45, 30.52],
    'odesa': [46.48, 30.72], 'krimea': [45.30, 34.20], 'crimea': [45.30, 34.20], 'warsawa': [52.23, 21.01], 'warsaw': [52.23, 21.01],
    'tehran': [35.69, 51.39], 'teheran': [35.69, 51.39], 'natanz': [33.72, 51.72], 'isfahan': [32.65, 51.67],
    'bandar abbas': [27.18, 56.28], 'chabahar': [25.29, 60.64], 'tel aviv': [32.08, 34.78], 'yerusalem': [31.77, 35.21],
    'jerusalem': [31.77, 35.21], 'gaza': [31.50, 34.47], 'haifa': [32.79, 34.99], 'damaskus': [33.51, 36.28],
    'tartus': [34.89, 35.89], 'baghdad': [33.31, 44.37], 'beirut': [33.89, 35.50], 'riyadh': [24.71, 46.67],
    'jeddah': [21.49, 39.19], 'doha': [25.29, 51.53], 'dubai': [25.20, 55.27], 'jebel ali': [25.01, 55.06],
    'abu dhabi': [24.45, 54.38], 'bahrain': [26.22, 50.59], 'kuwait': [29.38, 47.98], 'qatar': [25.29, 51.53],
    'kairo': [30.04, 31.24], 'cairo': [30.04, 31.24], 'alexandria': [31.20, 29.92], 'port said': [31.26, 32.30],
    'sanaa': [15.37, 44.19], 'aden': [12.79, 45.02], 'djibouti': [11.59, 43.15], 'ankara': [39.93, 32.86], 'istanbul': [41.01, 28.98],
    'taipei': [25.03, 121.56], 'kaohsiung': [22.63, 120.30], 'tokyo': [35.68, 139.69], 'osaka': [34.69, 135.50],
    'seoul': [37.57, 126.98], 'busan': [35.18, 129.08], 'pyongyang': [39.04, 125.76],
    'washington': [38.90, -77.04], 'washington dc': [38.90, -77.04], 'gedung putih': [38.90, -77.04], 'white house': [38.90, -77.04],
    'pentagon': [38.87, -77.06], 'new york': [40.71, -74.01], 'los angeles': [34.05, -118.24], 'san francisco': [37.77, -122.42],
    'norfolk': [36.85, -76.29], 'san diego': [32.72, -117.16], 'london': [51.51, -0.13], 'paris': [48.86, 2.35],
    'berlin': [52.52, 13.40], 'brussels': [50.85, 4.35], 'nato': [50.88, 4.43], 'roma': [41.90, 12.50], 'madrid': [40.42, -3.70],
    'rotterdam': [51.92, 4.48], 'jakarta': [-6.21, 106.85], 'tanjung priok': [-6.10, 106.88], 'surabaya': [-7.25, 112.75],
    'makassar': [-5.14, 119.43], 'natuna': [3.95, 108.38], 'singapura': [1.35, 103.82], 'pelabuhan singapura': [1.26, 103.82],
    'kuala lumpur': [3.14, 101.69], 'manila': [14.60, 120.98], 'hanoi': [21.03, 105.85], 'ho chi minh': [10.82, 106.63],
    'bangkok': [13.76, 100.50], 'new delhi': [28.61, 77.21], 'mumbai': [19.08, 72.88], 'islamabad': [33.69, 73.04],
    'karachi': [24.86, 67.01], 'gwadar': [25.12, 62.33], 'hambantota': [6.12, 81.12], 'kabul': [34.55, 69.20],
    'canberra': [-35.28, 149.13], 'sydney': [-33.87, 151.21], 'darwin': [-12.46, 130.84], 'ottawa': [45.42, -75.70],
    'mexico city': [19.43, -99.13], 'brasilia': [-15.79, -47.88], 'johannesburg': [-26.20, 28.05], 'nairobi': [-1.29, 36.82],
    // Pangkalan Militer Kunci
    'al udeid': [25.12, 51.31], 'pangkalan al udeid': [25.12, 51.31], 'diego garcia': [-7.32, 72.42],
    'okinawa': [26.21, 127.68], 'guam': [13.44, 144.79], 'pearl harbor': [21.35, -157.95], 'hawaii': [21.31, -157.86],
    'ramstein': [49.44, 7.60], 'incirlik': [37.00, 35.43], 'camp lemonnier': [11.55, 43.15],
    // Selat & Terusan Strategis
    'selat hormuz': [26.57, 56.25], 'hormuz': [26.57, 56.25], 'bab el-mandeb': [12.58, 43.33], 'suez': [30.58, 32.27],
    'terusan suez': [30.58, 32.27], 'selat malaka': [2.50, 101.20], 'malaka': [2.50, 101.20], 'selat sunda': [-5.92, 105.88],
    'selat lombok': [-8.75, 115.72], 'selat taiwan': [24.20, 119.50], 'selat luzon': [20.50, 121.50], 'selat gibraltar': [35.97, -5.50],
    'selat bosporus': [41.12, 29.08], 'bosporus': [41.12, 29.08], 'selat dardanella': [40.20, 26.40], 'terusan panama': [9.08, -79.68],
    'panama': [9.08, -79.68], 'selat bering': [65.75, -168.90], 'selat korea': [34.60, 129.40], 'selat dover': [51.05, 1.45],
    'selat kerch': [45.30, 36.60], 'selat mozambik': [-18.00, 41.00], 'selat magellan': [-53.50, -70.50],
    'lintasan drake': [-58.50, -65.00], 'tanjung harapan': [-34.36, 18.47], 'giuk gap': [63.00, -15.00],
    'koridor suwalki': [54.10, 23.20], 'koridor siliguri': [26.72, 88.43], 'koridor wakhan': [37.00, 73.00],
    'laut natuna utara': [4.50, 108.50], 'rute laut utara': [73.00, 95.00], 'selat denmark': [66.00, -27.00],
    // Laut, Teluk & Samudra
    'teluk persia': [26.50, 52.50], 'persian gulf': [26.50, 52.50], 'teluk oman': [24.50, 58.50], 'teluk aden': [12.50, 48.00],
    'laut merah': [20.00, 38.50], 'laut mediterania': [35.50, 18.00], 'mediterania': [35.50, 18.00], 'laut hitam': [43.40, 34.00],
    'laut kaspia': [41.50, 50.60], 'laut baltik': [58.00, 20.00], 'laut utara': [56.50, 3.50], 'laut arab': [15.50, 65.00],
    'laut china selatan': [14.50, 114.50], 'laut china timur': [29.00, 125.00], 'laut kuning': [35.50, 123.50],
    'laut jepang': [40.00, 135.00], 'laut okhotsk': [53.00, 148.00], 'laut jawa': [-5.50, 110.00], 'teluk benggala': [14.00, 88.00],
    'teluk meksiko': [25.00, -90.00], 'samudra atlantik': [35.00, -40.00], 'samudra pasifik': [15.00, 165.00],
    'samudra hindia': [-10.00, 75.00], 'samudra arktik': [78.00, 40.00], 'arktik': [78.00, 40.00], 'greenland': [71.70, -42.60],
    // Sungai & Danau Strategis
    'sungai amur': [48.50, 134.80], 'amur': [48.50, 134.80], 'danau baikal': [53.55, 108.16], 'danau toba': [2.68, 98.88],
    'danau victoria': [-1.00, 33.00], 'sungai nil': [26.00, 32.70], 'sungai efrat': [34.50, 40.90], 'sungai tigris': [34.20, 43.80],
    'sungai yangtze': [30.60, 114.30], 'sungai mekong': [14.00, 105.80], 'sungai danube': [45.20, 20.00], 'sungai rhine': [50.35, 7.60],
    'sungai amazon': [-3.10, -60.02], 'sungai mississippi': [32.30, -90.90], 'sungai gangga': [25.30, 83.00], 'sungai indus': [27.70, 68.85],
    'danau superior': [47.70, -87.50], 'danau kaspia': [41.50, 50.60], 'danau aral': [45.00, 59.50], 'danau tanganyika': [-6.20, 29.50],
    // Benua & Kawasan Geopolitik Utama
    'asia': [34.00, 100.00], 'benua asia': [34.00, 100.00], 'eropa': [50.00, 15.00], 'benua eropa': [50.00, 15.00], 'europe': [50.00, 15.00],
    'afrika': [2.00, 20.00], 'benua afrika': [2.00, 20.00], 'africa': [2.00, 20.00],
    'amerika utara': [45.00, -100.00], 'north america': [45.00, -100.00], 'amerika selatan': [-15.00, -60.00], 'south america': [-15.00, -60.00],
    'amerika latin': [-10.00, -65.00], 'oseania': [-20.00, 140.00], 'oceania': [-20.00, 140.00], 'antartika': [-75.00, 0.00], 'antarctica': [-75.00, 0.00],
    'timur tengah': [28.00, 45.00], 'middle east': [28.00, 45.00], 'asia tenggara': [4.00, 112.00], 'southeast asia': [4.00, 112.00], 'asean': [4.00, 112.00],
    'asia timur': [35.00, 118.00], 'east asia': [35.00, 118.00], 'asia selatan': [22.00, 79.00], 'asia tengah': [44.00, 66.00],
    'eropa timur': [50.00, 30.00], 'eropa barat': [48.00, 4.00], 'skandinavia': [62.00, 15.00], 'balkan': [43.00, 20.00], 'kaukasus': [42.00, 44.50],
    'indo-pasifik': [5.00, 125.00], 'indo pasifik': [5.00, 125.00], 'tanduk afrika': [8.00, 46.00], 'sahel': [15.00, 5.00], 'karibia': [18.00, -75.00],
    'laut karibia': [15.00, -75.00], 'laut banda': [-5.50, 127.00], 'laut sulawesi': [3.00, 122.00], 'laut arafura': [-9.50, 135.00],
    'laut filipina': [18.00, 130.00], 'laut timor': [-10.50, 127.00], 'laut aegea': [38.50, 25.20], 'laut azov': [46.00, 36.80],
    'selat makassar': [-2.00, 118.00], 'selat karimata': [-1.80, 108.70], 'pulau jawa': [-7.20, 110.00], 'jawa': [-7.10, 110.40], 'sumatra': [-0.50, 101.50], 'sumatera': [-0.50, 101.50],
    'kalimantan': [0.50, 114.50], 'sulawesi': [-2.00, 120.50], 'papua': [-4.00, 138.00], 'bali': [-8.40, 115.18], 'ikn': [-0.97, 116.71], 'nusantara': [-2.20, 113.50],
    // Bandar, Kesultanan & Kerajaan Sejarah Nusantara
    'aceh': [5.55, 95.32], 'banda aceh': [5.55, 95.32], 'samudera pasai': [5.15, 97.14], 'samudra pasai': [5.15, 97.14], 'pasai': [5.15, 97.14],
    'perlak': [4.88, 97.87], 'barus': [2.01, 98.40], 'palembang': [-2.99, 104.76], 'sriwijaya': [-2.99, 104.76], 'srivijaya': [-2.99, 104.76],
    'malaka': [2.19, 102.25], 'melaka': [2.19, 102.25], 'kesultanan malaka': [2.19, 102.25], 'pelabuhan malaka': [2.19, 102.25],
    'johor': [1.49, 103.74], 'riau': [0.92, 104.45], 'banten': [-6.03, 106.15], 'kesultanan banten': [-6.03, 106.15], 'sunda kelapa': [-6.12, 106.81], 'batavia': [-6.13, 106.81],
    'cirebon': [-6.71, 108.56], 'demak': [-6.89, 110.64], 'kesultanan demak': [-6.89, 110.64], 'jepara': [-6.59, 110.67],
    'tuban': [-6.90, 112.06], 'gresik': [-7.16, 112.65], 'majapahit': [-7.55, 112.38], 'trowulan': [-7.55, 112.38], 'singasari': [-7.89, 112.66],
    'banjarmasin': [-3.32, 114.59], 'gowa': [-5.20, 119.45], 'tallo': [-5.11, 119.45], 'buton': [-5.47, 122.63],
    'maluku': [-3.20, 128.18], 'kepulauan maluku': [-2.20, 127.90], 'ambon': [-3.70, 128.18], 'banda': [-4.52, 129.90], 'kepulauan banda': [-4.52, 129.90],
    'ternate': [0.79, 127.38], 'kesultanan ternate': [0.79, 127.38], 'tidore': [0.68, 127.40], 'jailolo': [1.07, 127.47],
    // Titik Sejarah Jalur Sutra, Rempah, Mongol, India, Timur Tengah & Eropa
    'gujarat': [21.65, 72.15], 'cambay': [22.30, 72.62], 'surat': [21.17, 72.83], 'kalikut': [11.25, 75.78], 'calicut': [11.25, 75.78], 'goa': [15.49, 73.82],
    'bengal': [22.57, 88.36], 'sri lanka': [7.87, 80.77], 'ceylon': [7.87, 80.77],
    'quanzhou': [24.87, 118.67], 'pelabuhan quanzhou': [24.82, 118.85], 'guangzhou': [23.13, 113.26], 'kanton': [23.13, 113.26], 'hangzhou': [30.27, 120.15],
    'nanjing': [32.06, 118.80], 'cheng ho': [32.06, 118.80], 'laksamana cheng ho': [32.06, 118.80], 'zheng he': [32.06, 118.80],
    'semarang': [-6.95, 110.42], 'pelabuhan semarang': [-6.95, 110.42], 'tanjung priok': [-6.10, 106.88], 'jakarta': [-6.20, 106.85],
    'surabaya': [-7.22, 112.72], 'makassar': [-5.14, 119.41], 'palembang': [-2.99, 104.76], 'aceh': [5.55, 95.32],
    'tiongkok': [32.06, 118.80], 'china': [32.06, 118.80], 'indonesia': [-6.95, 110.42], 'nusantara': [-6.95, 110.42], 'jawa': [-6.95, 110.42],
    'dinasti song': [30.27, 120.15], 'dinasti yuan': [39.90, 116.40], 'dinasti ming': [32.06, 118.80],
    'kekaisaran mongol': [42.50, 112.00], 'khanat mongol': [42.50, 112.00], 'mongol': [42.50, 112.00], 'karakorum': [47.20, 102.85],
    'siam': [14.35, 100.57], 'ayutthaya': [14.35, 100.57], 'sukhothai': [17.01, 99.82], 'champa': [13.78, 109.22], 'khmer': [13.41, 103.87],
    'hadramaut': [14.54, 49.12], 'mekkah': [21.42, 39.83], 'makkah': [21.42, 39.83], 'madinah': [24.47, 39.61],
    'konstantinopel': [41.01, 28.98], 'utsmani': [41.01, 28.98], 'ottoman': [41.01, 28.98],
    'venezia': [45.44, 12.32], 'venice': [45.44, 12.32], 'genoa': [44.41, 8.93],
    'sarajevo': [43.86, 18.41], 'beograd': [44.79, 20.45], 'belgrade': [44.79, 20.45], 'wina': [48.21, 16.37], 'vienna': [48.21, 16.37],
    'budapest': [47.50, 19.04], 'prague': [50.08, 14.44], 'praha': [50.08, 14.44], 'munich': [48.14, 11.58], 'verdun': [49.16, 5.38],
    'normandia': [49.34, -0.55], 'dunkirk': [51.03, 2.38], 'stalingrad': [48.71, 44.51], 'volgograd': [48.71, 44.51], 'hiroshima': [34.39, 132.46],
    'lisabon': [38.72, -9.14], 'lisbon': [38.72, -9.14], 'portugis': [38.72, -9.14], 'amsterdam': [52.37, 4.90], 'voc': [52.37, 4.90],
    'laut andaman': [10.50, 95.50], 'samudra hindia utara': [6.50, 84.00],
    'balikpapan': [-1.27, 116.83], 'batam': [1.05, 104.03], 'morowali': [-2.83, 122.16], 'timika': [-4.55, 136.89],
    'odessa': [46.48, 30.72], 'kharkiv': [49.99, 36.23], 'donbas': [48.10, 37.80], 'mariupol': [47.10, 37.55],
    'rafah': [31.29, 34.24], 'golan': [33.00, 35.75], 'latakia': [35.52, 35.79], 'hodeidah': [14.80, 42.95], 'port sudan': [19.62, 37.22],
    'muscat': [23.59, 58.38], 'ras tanura': [26.64, 50.16], 'abqaiq': [25.94, 49.67], 'murmansk': [68.97, 33.09], 'novorossiysk': [44.72, 37.77],
    'sakhalin': [50.60, 142.70], 'kuril': [46.50, 151.80], 'spratly': [10.00, 114.00], 'paracel': [16.50, 112.00],
    'yokosuka': [35.28, 139.67], 'subic': [14.82, 120.28], 'changi': [1.35, 104.02],
  };

  function inferPlaceKind(name) {
    const s = String(name || '').toLowerCase();
    if (/selat|terusan|hormuz|suez|panama|malaka|mandeb|gibraltar|bosporus|kerch|dardanella|bering/.test(s)) return 'strait';
    if (/laut|teluk|samudra|sea|gulf|ocean|mediterania/.test(s)) return 'sea';
    if (/danau|sungai|lake|river/.test(s)) return 'lake';
    if (/pelabuhan|port|priok|gwadar|chabahar|hambantota|rotterdam|jebel ali|bandar|ras tanura|novorossiysk|murmansk/.test(s)) return 'port';
    if (/pangkalan|base|pentagon|al udeid|diego garcia|ramstein|incirlik|okinawa|guam|pearl harbor|norfolk|tartus|sevastopol|yokosuka|subic/.test(s)) return 'base';
    if (/benua|asia|eropa|europe|afrika|africa|amerika utara|amerika selatan|amerika latin|oseania|oceania|antartika|timur tengah|middle east|indo-pasifik|skandinavia|balkan|kaukasus|sahel|karibia/.test(s)) return 'region';
    return 'city';
  }

  for(const name of ['selatan','timur'])for(const term of ['tiongkok','cina'])STRATEGIC_PLACES['laut '+term+' '+name]=STRATEGIC_PLACES['laut china '+name];
  const SORTED_STRATEGIC_PLACES = Object.entries(STRATEGIC_PLACES)
    .sort((a, b) => b[0].length - a[0].length)
    .map(([k, coord]) => ({ k, coord, rx: new RegExp(`(^|[^a-z0-9])${escRx(k)}($|[^a-z0-9])`, 'i') }));

  function resolveCatalogPlace(rawStr) {
    const low = String(rawStr || '').trim().toLowerCase();
    if (!low) return null;
    if (STRATEGIC_PLACES[low]) {
      const [lat, lon] = STRATEGIC_PLACES[low];
      return { name: String(rawStr).trim(), lat, lon, kind: inferPlaceKind(low) };
    }
    for (const item of SORTED_STRATEGIC_PLACES) {
      if (item.rx.test(low)) {
        return { name: String(rawStr).trim(), lat: item.coord[0], lon: item.coord[1], kind: inferPlaceKind(item.k) };
      }
    }
    const iso = resolveCountryIsoSmart(low);
    if (iso && COUNTRY_BY_ISO[iso]) {
      const c = COUNTRY_BY_ISO[iso];
      return { name: c.name, lat: c.lat, lon: c.lon, kind: 'country', iso };
    }
    return null;
  }

  function registerProjectWaypoints(rawList) {
    const map = {};
    if (!Array.isArray(rawList)) { state.project.waypoints = map; return map; }
    rawList.forEach((w, idx) => {
      if (!w || typeof w !== 'object') return;
      const id = String(w.id || String.fromCharCode(65 + (idx % 26))).trim().toUpperCase();
      const name = String(w.name || w.label || w.place || id).trim();
      const catalog = resolveCatalogPlace(name);
      const aiLat = Number(w.lat ?? w.latitude), aiLon = Number(w.lon ?? w.lng ?? w.longitude);
      const lat = catalog ? catalog.lat : (Number.isFinite(aiLat) ? Math.max(-82, Math.min(82, aiLat)) : NaN);
      const lon = catalog ? catalog.lon : (Number.isFinite(aiLon) ? Math.max(-180, Math.min(180, aiLon)) : NaN);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      const entry = {
        id,
        name,
        kind: String(w.kind || w.type || catalog?.kind || inferPlaceKind(name)).toLowerCase(),
        lat: +lat.toFixed(3),
        lon: +lon.toFixed(3),
        iso: resolveCountryIsoSmart(w.iso || w.country) || catalog?.iso || undefined,
      };
      map[id] = entry;
      map[name.toLowerCase()] = entry;
    });
    state.project.waypoints = map;
    return map;
  }

  function resolvePlaceMeta(val) {
    if (val == null) return null;
    if (Array.isArray(val) && val.length >= 2) {
      const la = Number(val[0]), lo = Number(val[1]);
      if (Number.isFinite(la) && Number.isFinite(lo)) return { name: '', lat: Math.max(-82, Math.min(82, la)), lon: Math.max(-180, Math.min(180, lo)), kind: 'city' };
    }
    if (typeof val === 'object') {
      if (val.point || val.waypoint || val.id) {
        const hit = resolvePlaceMeta(val.point || val.waypoint || val.id);
        if (hit) return hit;
      }
      const la = Number(val.lat ?? val.latitude), lo = Number(val.lon ?? val.lng ?? val.longitude);
      if (Number.isFinite(la) && Number.isFinite(lo)) {
        const nm = String(val.name || val.place || val.label || '').trim();
        return { name: nm, lat: Math.max(-82, Math.min(82, la)), lon: Math.max(-180, Math.min(180, lo)), kind: val.kind || inferPlaceKind(nm) };
      }
      if (val.place || val.name || val.country || val.iso) return resolvePlaceMeta(val.place || val.name || val.country || val.iso);
    }
    if (typeof val === 'string') {
      const raw = val.trim();
      if (!raw) return null;
      const wps = state.project?.waypoints || {};
      const byId = wps[raw.toUpperCase()];
      if (byId && Number.isFinite(byId.lat) && Number.isFinite(byId.lon)) return { ...byId };
      const byName = wps[raw.toLowerCase()];
      if (byName && Number.isFinite(byName.lat) && Number.isFinite(byName.lon)) return { ...byName };
      const cat = resolveCatalogPlace(raw);
      if (cat) return cat;
    }
    return null;
  }

  function resolvePlaceCoord(val) {
    const m = resolvePlaceMeta(val);
    return m ? [m.lat, m.lon] : null;
  }

  // Smooth 3D Spherical Quadratic Bezier curve (20 geodesic segments, Date-Line safe, zero V-elbow)
  function buildCurvedPath(p0, p1, curvature = 0.15) {
    const v0 = latLonToVec3(p0[0], p0[1]), v1 = latLonToVec3(p1[0], p1[1]);
    const dot = Math.max(-0.9999, Math.min(0.9999, v0[0] * v1[0] + v0[1] * v1[1] + v0[2] * v1[2]));
    const ang = Math.acos(dot);
    if (ang < 0.015) return [[p0[0], p0[1]], [p1[0], p1[1]]];
    let mx = v0[0] + v1[0], my = v0[1] + v1[1], mz = v0[2] + v1[2];
    let mLen = Math.hypot(mx, my, mz);
    if (mLen < 0.001) { mx = -v0[2]; my = 0.4; mz = v0[0]; mLen = Math.hypot(mx, my, mz) || 1; }
    mx /= mLen; my /= mLen; mz /= mLen;
    // Normal vector perpendicular to great-circle plane, oriented gently poleward for cinematic 3D arch
    let nx = v0[1] * v1[2] - v0[2] * v1[1], ny = v0[2] * v1[0] - v0[0] * v1[2], nz = v0[0] * v1[1] - v0[1] * v1[0];
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen; ny /= nLen; nz /= nLen;
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const arch = Math.min(0.28, Math.sin(ang * 0.5) * curvature * 2.0);
    let cx = mx + nx * arch, cy = my + ny * arch, cz = mz + nz * arch;
    const cLen = Math.hypot(cx, cy, cz) || 1;
    cx /= cLen; cy /= cLen; cz /= cLen;
    const steps = Math.max(12, Math.min(28, Math.round((ang * RAD2DEG) / 3.5)));
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, omt = 1 - t;
      const bx = omt * omt * v0[0] + 2 * omt * t * cx + t * t * v1[0];
      const by = omt * omt * v0[1] + 2 * omt * t * cy + t * t * v1[1];
      const bz = omt * omt * v0[2] + 2 * omt * t * cz + t * t * v1[2];
      const ll = vec3ToLatLon([bx, by, bz]);
      pts.push([+ll.lat.toFixed(3), +ll.lon.toFixed(3)]);
    }
    return pts;
  }

  function buildMultiWaypointPath(metas, curvature = 0.08) {
    if (metas.length < 2) return [];
    if (metas.length === 2) return buildCurvedPath([metas[0].lat, metas[0].lon], [metas[1].lat, metas[1].lon], curvature);
    // Keep exact waypoint nodes; sampleGeoPath uses 3D Spherical Catmull-Rom through all nodes
    const out = [[metas[0].lat, metas[0].lon]];
    for (let i = 0; i < metas.length - 1; i++) {
      const a = metas[i], b = metas[i + 1];
      const d = sphAngDeg(a.lat, a.lon, b.lat, b.lon);
      if (d > 24) {
        // Subdivide long ocean legs along great-circle so Catmull-Rom stays tight to sphere
        const vA = latLonToVec3(a.lat, a.lon), vB = latLonToVec3(b.lat, b.lon);
        const sub = Math.min(6, Math.ceil(d / 15));
        for (let s = 1; s < sub; s++) {
          const f = s / sub;
          const ll = vec3ToLatLon([lerp(vA[0], vB[0], f), lerp(vA[1], vB[1], f), lerp(vA[2], vB[2], f)]);
          out.push([+ll.lat.toFixed(3), +ll.lon.toFixed(3)]);
        }
      }
      out.push([b.lat, b.lon]);
    }
    return out;
  }

  // Snap inland country centroids/capitals to naval sea ports when used by maritime units so ships never sail across continents
  function snapMetaToNavalWater(meta, peerMeta) {
    if (!meta) return meta;
    const peerLon = peerMeta ? peerMeta.lon : meta.lon;
    // Keep generic "Samudra Hindia" in the Northern shipping lane when sailing to/from Strait of Malacca so ships sail straight East around Aceh
    if (/^samudra\s+hindia$/i.test((meta.name || '').trim()) && peerLon >= 94) {
      return { name: 'Samudra Hindia', lat: 6.30, lon: 84.50, kind: 'sea' };
    }
    if (meta.kind === 'sea' || meta.kind === 'strait' || meta.kind === 'port') return meta;
    const iso = meta.iso || resolveCountryIsoSmart(meta.name);
    if (iso === '840' && meta.lat > 26 && meta.lon > -115 && meta.lon < -78) {
      const goPacific = peerLon > 95 || peerLon < -115;
      return goPacific
        ? { name: 'San Diego Naval', lat: 32.68, lon: -117.45, kind: 'port', iso: '840' }
        : { name: 'Norfolk Naval', lat: 36.95, lon: -75.85, kind: 'port', iso: '840' };
    }
    if (iso === '643' && meta.lat > 48 && meta.lon > 34 && meta.lon < 145) {
      return peerLon > 95
        ? { name: 'Vladivostok', lat: 43.10, lon: 132.00, kind: 'port', iso: '643' }
        : { name: 'Armada Utara', lat: 69.10, lon: 33.20, kind: 'port', iso: '643' };
    }
    if (iso === '156' || /tiongkok|china|cheng\s*ho|zheng\s*he|nanjing|dinasti\s*ming/i.test(meta.name || '')) {
      // Armada Cheng Ho berangkat dari Nanjing; Tiongkok generik dari Quanzhou.
      return /cheng\s*ho|zheng\s*he|nanjing|dinasti\s*ming/i.test(meta.name || '')
        ? { name: 'Nanjing (Tiongkok)', lat: 32.06, lon: 118.80, kind: 'port', iso: '156' }
        : { name: 'Pelabuhan Quanzhou (Tiongkok)', lat: 24.82, lon: 118.85, kind: 'port', iso: '156' };
    }
    if (iso === '360' || /^(indonesia|nusantara|jawa)$/i.test((meta.name || '').trim())) {
      return peerLon < 100
        ? { name: 'Tanjung Priok (Indonesia)', lat: -6.10, lon: 106.88, kind: 'port', iso: '360' }
        : { name: 'Semarang (Indonesia)', lat: -6.95, lon: 110.42, kind: 'port', iso: '360' };
    }
    if (iso === '496' || /mongol|yuan/i.test(meta.name || '')) return { name: 'Pelabuhan Quanzhou', lat: 24.82, lon: 118.85, kind: 'port', iso: '156' };
    if (iso === '364' && meta.lat > 28) return { name: 'Bandar Abbas', lat: 27.10, lon: 56.28, kind: 'port', iso: '364' };
    if (iso === '682' && meta.lon > 41 && meta.lon < 49) {
      return peerLon < 42
        ? { name: 'Jeddah (Laut Merah)', lat: 21.48, lon: 39.10, kind: 'port', iso: '682' }
        : { name: 'Teluk Persia', lat: 26.80, lon: 50.60, kind: 'sea', iso: '682' };
    }
    if (iso === '376') return { name: 'Pesisir Haifa', lat: 32.85, lon: 34.80, kind: 'port', iso: '376' };
    if (iso === '804' && meta.lat > 47) return { name: 'Odesa (Laut Hitam)', lat: 46.30, lon: 30.85, kind: 'port', iso: '804' };
    if (iso === '356' && meta.lat > 20 && meta.lon > 74 && meta.lon < 85) return { name: 'Pesisir Gujarat', lat: 21.20, lon: 72.10, kind: 'port', iso: '356' };
    if (iso === '818' && meta.lat < 30.8) return { name: 'Terusan Suez', lat: 30.58, lon: 32.27, kind: 'strait', iso: '818' };
    if (iso === '620' || /eropa|portugis|spanyol|belanda/i.test(meta.name || '')) {
      if (peerLon > 60 && meta.lat > 36) return { name: 'Samudra Hindia Barat', lat: 8.50, lon: 74.50, kind: 'sea' };
    }
    return meta;
  }

  // Jaringan jalur laut: titik berurutan = ruas yang sah, koordinat sama = persimpangan
  var SEA_LANES = [
    "59.9,29 59.6,24 58,20 55.3,15.5 55,13 55.6,12.7 56.1,12.6 57.8,11 58,8 56,4 52.5,3 51,1.5 50,-2 48.7,-6 44,-10 37,-10 36,-6.5 35.97,-5.5",
    "35.97,-5.5 36.5,-2 37.5,1 37.6,9.5 37.3,11.5 34.5,19 33.5,26 31.5,32.35 30.6,32.3 29.9,32.55 27.8,33.8 24,36.5 20,38.5 15.5,41.5 12.6,43.35 12,45 13,50 13,55",
    "33.5,26 35.5,26.8 38.5,25 40,25.9 40.15,26.35 40.4,26.7 40.8,28 41.1,29.05 41.5,29.2 43.5,31 46.3,31",
    "13,55 17,60 22,60.5 24.5,58.8 25.8,57 26.5,56.5 26.2,55.5 26,53 27,51 29,49.5",
    "13,55 8,66 7.5,76.5 5.6,80.5 6.1,95 5.5,98 3,100.5 2,102 1.2,103.6 1.3,104.5",
    "8,66 18,71.5 20,69 22.5,68 24.3,66.8 24.5,62 22,60.5", "18,71.5 20.5,71.7",
    "5.6,80.5 8,82.5 13,81 17,84 20,88 15,93 10,94 6.1,95",
    "1.3,104.5 4,106 8,109.5 12,111 17,113 21,116 24,119 27,122 31,123 37,123.5 38.4,121.2 39,119.5",
    "31,123 32,128 34.6,129.5 37,131 42,132.5", "31,123 30,130 33,137 34.6,139.8", "24,119 21,120 20,126 34.6,139.8",
    "1.3,104.5 0,106 -1.8,108.7 -5,110 -5.8,114 -6.2,120.5 -5,125 -3.8,128",
    "12,111 8,109.5 4,108 0,107.8 -2.5,108.7 -5,110",
    "-5.8,114 -8.4,115.75 -11,115 -22,112 -35,114 -37,130 -39.5,146 -38,151 -34,151.5",
    "13,55 12,54 -2,48 -15,42 -30,33 -35,26 -35.5,19 -30,14 -15,8 0,0 4,-9 14,-19 28,-19 37,-10",
    "48.7,-6 42,-50 40,-70 37,-75.5", "40,-70 35,-74 27,-79.3 24.3,-81 24,-85 29,-90",
    "28,-19 25,-70 40,-70", "25,-70 22,-72.5 20,-73.8 15,-76 9.5,-79.9 8.8,-79.5 6,-80 8,-85 16,-102 23,-111 32.6,-118 37.7,-123",
    "4,-9 -6,-33 -24,-44 -36,-54 -56,-66 -55,-77 -35,-74 -12,-79 6,-80",
    "34.6,139.8 38,160 40,180 42,-150 37.7,-123", "34.6,139.8 21,-158 32.6,-118"
  ];
  var seaGraph;
  function getSeaGraph() {
    if (seaGraph) return seaGraph;
    const map = {}, nodes = [];
    const get = (k) => map[k] || (nodes.push(map[k] = { lat: +k.split(',')[0], lon: +k.split(',')[1], adj: [] }), map[k]);
    SEA_LANES.forEach((l) => l.split(' ').map(get).forEach((n, i, a) => {
      if (!i) return;
      const p = a[i - 1], d = sphAngDeg(p.lat, p.lon, n.lat, n.lon);
      n.adj.push([p, d]); p.adj.push([n, d]);
    }));
    return (seaGraph = nodes);
  }
  const nearestSea = (m) => getSeaGraph().reduce((best, n) => { const d = sphAngDeg(m.lat, m.lon, n.lat, n.lon); return d < best.d ? { n, d } : best; }, { d: 999 });
  function seaLeg(a, b) {
    const A = nearestSea(a), B = nearestSea(b);
    if (sphAngDeg(a.lat, a.lon, b.lat, b.lon) < 3) return { pts: [a, b], len: 0.1 };
    const dist = new Map([[A.n, 0]]), prev = new Map(), open = new Set([A.n]);
    while (open.size) {
      let u; open.forEach((n) => { if (!u || dist.get(n) < dist.get(u)) u = n; });
      open.delete(u);
      if (u === B.n) break;
      u.adj.forEach(([v, d]) => { const nd = dist.get(u) + d; if (!dist.has(v) || nd < dist.get(v)) { dist.set(v, nd); prev.set(v, u); open.add(v); } });
    }
    const pts = [];
    for (let n = B.n; n; n = prev.get(n)) pts.unshift({ lat: n.lat, lon: n.lon });
    // Asal & tujuan SELALU jadi ujung rute, walau jauh dari node laut terdekat.
    // Membuangnya membuat kapal/panah mulai dari tengah lautan, bukan dari
    // tempat yang disebut narasi.
    pts.unshift(a);
    pts.push(b);
    return { pts, len: dist.get(B.n) + A.d + B.d };
  }
  function routeMaritimeMetas(metas) {
    if (metas.length < 2) return metas;
    const m = metas.map((x, i) => snapMetaToNavalWater(x, metas[i === 0 ? 1 : i - 1]));
    // Buang titik antara yang ngawur (jauh dari laut atau bikin rute memutar)
    for (let i = 1; i < m.length - 1; i++) {
      if (nearestSea(m[i]).d > 5 || seaLeg(m[i - 1], m[i]).len + seaLeg(m[i], m[i + 1]).len > seaLeg(m[i - 1], m[i + 1]).len * 1.3 + 4) m.splice(i--, 1);
    }
    const out = [];
    for (let i = 0; i < m.length - 1; i++) {
      seaLeg(m[i], m[i + 1]).pts.forEach((q) => {
        const p = out[out.length - 1];
        if (p) {
          const d = sphAngDeg(p.lat, p.lon, q.lat, q.lon);
          if (d < 0.3) return;
          const va = latLonToVec3(p.lat, p.lon), vb = latLonToVec3(q.lat, q.lon), k = Math.ceil(d / 1.5);
          for (let j = 1; j < k; j++) out.push(vec3ToLatLon(va.map((v, c) => lerp(v, vb[c], j / k))));
        }
        out.push(q);
      });
    }
    return out;
  }

  function extractLatLon(a, cam, seedIdx = 0) {
    const named = resolvePlaceCoord(a.point || a.waypoint || a.place || a.location || a.city || a.target || a.label || a.title || a.name || a.country);
    let lat = Number(a.lat ?? a.latitude ?? (Array.isArray(a.coord) ? a.coord[0] : (Array.isArray(a.position) ? a.position[0] : NaN)));
    let lon = Number(a.lon ?? a.lng ?? a.longitude ?? (Array.isArray(a.coord) ? a.coord[1] : (Array.isArray(a.position) ? a.position[1] : NaN)));
    if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && named) return { lat: named[0], lon: named[1] };
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      const isoC = (a.iso || a.flagIso) ? COUNTRY_BY_ISO[resolveCountryIsoSmart(a.iso || a.flagIso)] : null;
      if (isoC) return { lat: isoC.lat, lon: isoC.lon };
      // Deterministic tight golden-angle offset around scene focus (never random ocean darts!)
      const ang = seedIdx * 2.39996, rad = seedIdx === 0 ? 0 : (0.85 + (seedIdx % 4) * 0.55);
      lat = (cam?.lat ?? 20) + Math.sin(ang) * rad * 0.8;
      lon = (cam?.lon ?? 105) + Math.cos(ang) * rad;
    }
    return { lat: Math.max(-82, Math.min(82, lat)), lon: (((lon + 540) % 360) - 180) };
  }

  function extractPathWithPins(a, isMaritime = false) {
    const finalize = (rawMetas, curv) => {
      const sea = isMaritime || rawMetas.every((m) => ['port', 'sea', 'strait'].includes(m.kind));
      const metas = sea ? routeMaritimeMetas(rawMetas) : rawMetas;
      return {
        path: buildMultiWaypointPath(metas, sea ? 0 : (a.type === 'glowing_pipeline' ? 0 : curv)),
        waypointPins: (() => {
          const named = metas.filter((m) => m.name);
          const keep = named.filter((m, i) => i === 0 || i === named.length - 1 || ['port', 'strait', 'city'].includes(m.kind));
          const seen = new Set();
          return keep.filter((m) => { const k = m.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
            .map((m) => ({ name: m.name, lat: m.lat, lon: m.lon, kind: m.kind || 'city', iso: m.iso }));
        })(),
      };
    };
    if (Array.isArray(a.waypoints) && a.waypoints.length >= 2) {
      const metas = a.waypoints.map((w) => resolvePlaceMeta(w)).filter(Boolean);
      if (metas.length >= 2) {
        let totalSpan = 0;
        for (let i = 0; i < metas.length - 1; i++) totalSpan += sphAngDeg(metas[i].lat, metas[i].lon, metas[i + 1].lat, metas[i + 1].lon);
        if (totalSpan >= 1.0) return finalize(metas, 0.09);
      }
    }
    const fromM = resolvePlaceMeta(a.fromPoint ?? a.fromPlace ?? a.fromCountry ?? a.from);
    const toM = resolvePlaceMeta(a.toPoint ?? a.toPlace ?? a.toCountry ?? a.to);
    if (fromM && toM && sphAngDeg(fromM.lat, fromM.lon, toM.lat, toM.lon) >= 1.0) {
      return finalize([fromM, toM], 0.15);
    }
    const raw = a.path || a.points || a.coordinates || a.route;
    if (Array.isArray(raw) && raw.length >= 2) {
      const metas = raw.map((p) => resolvePlaceMeta(p)).filter(Boolean);
      if (metas.length >= 2) {
        let totalSpan = 0;
        for (let i = 0; i < metas.length - 1; i++) totalSpan += sphAngDeg(metas[i].lat, metas[i].lon, metas[i + 1].lat, metas[i + 1].lon);
        if (totalSpan < 0.8) return null;
        return finalize(metas, 0.08);
      }
    }
    return null;
  }

  function extractPath(a) {
    const res = extractPathWithPins(a);
    return res ? res.path : null;
  }

  function autoFrameScene(sc) {
    const minZ = getMinBroadcastZoom();
    const focusCoord = sc.focusPlace ? resolvePlaceCoord(sc.focusPlace) : null;
    const pointPts = [], allPts = [];
    (sc.assets || []).forEach((a) => {
      if (Array.isArray(a.path)) {
        // Sample start, mid, end so 28-point dense paths don't outweigh point assets 10:1
        const p0 = a.path[0], pm = a.path[Math.floor(a.path.length * 0.5)], p1 = a.path[a.path.length - 1];
        [p0, pm, p1].forEach((p) => { if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) allPts.push(p); });
      } else if (Array.isArray(a.polygon)) {
        a.polygon.forEach((p) => { if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) allPts.push(p); });
      } else if (Number.isFinite(a.lat) && Number.isFinite(a.lon)) {
        pointPts.push([a.lat, a.lon]);
        allPts.push([a.lat, a.lon]);
      }
    });
    if (!allPts.length) {
      (sc.highlights || []).forEach((h) => {
        const c = COUNTRY_BY_ISO[h.iso];
        if (!c) return;
        // Use Moscow [55.75, 37.62] instead of central Siberia [61.5, 105.3] when Russia is paired with European places!
        if (h.iso === '643' && focusCoord && focusCoord[1] < 60) allPts.push([55.75, 37.62]);
        else allPts.push([c.lat, c.lon]);
      });
    }
    const cam = sc.camera || { lat: focusCoord ? focusCoord[0] : 25, lon: focusCoord ? focusCoord[1] : 45, zoom: 3.8, pitch: 22, bearing: 0 };
    if (!allPts.length && !focusCoord) {
      cam.zoom = Math.max(minZ + 0.3, Number(cam.zoom) || 3.4);
      cam.pitch = Math.max(8, Math.min(32, Number(cam.pitch) || 22));
      cam.bearing = 0;
      sc.camera = cam;
      return;
    }
    if (!allPts.length && focusCoord) {
      cam.lat = +focusCoord[0].toFixed(2);
      cam.lon = +focusCoord[1].toFixed(2);
      cam.zoom = Math.max(3.6, Math.min(5.2, Number(cam.zoom) || 4.2));
      cam.pitch = Math.max(8, Math.min(32, Number(cam.pitch) || 22));
      cam.bearing = 0;
      sc.camera = cam;
      return;
    }

    // Prioritize tight focal cluster (point icons/labels around focusPlace) so local scenes like Sarajevo 1914 or Selat Malaka zoom in big & readable!
    const routePts = [];
    (sc.assets || []).forEach((a) => {
      if (Array.isArray(a.path) && a.path.length >= 2 && ['unit_move', 'tapered_arrow', 'glowing_pipeline'].includes(a.type)) {
        routePts.push(a.path[0], a.path[a.path.length - 1]);
      }
    });
    const corePts = routePts.length >= 2 ? routePts
      : (pointPts.length >= 2 && focusCoord)
        ? pointPts.filter((p) => sphAngDeg(focusCoord[0], focusCoord[1], p[0], p[1]) <= 22)
        : (pointPts.length >= 2 ? pointPts : allPts);
    const usePts = corePts.length >= 2 ? corePts : allPts;

    let sumLat = 0, sinLon = 0, cosLon = 0;
    usePts.forEach(([la, lo]) => {
      sumLat += la;
      sinLon += Math.sin(lo * DEG2RAD);
      cosLon += Math.cos(lo * DEG2RAD);
    });
    const cLat = sumLat / usePts.length;
    const cLon = Math.atan2(sinLon, cosLon) * RAD2DEG;
    const dists = allPts.map(([la, lo]) => sphAngDeg(cLat, cLon, la, lo)).sort((a, b) => a - b);
    const maxDeg = dists[dists.length - 1] || 0;
    // Use 75th-percentile span so 1 distant arrow tail doesn't zoom the whole globe out into a tiny marble!
    const coreSpanDeg = dists[Math.min(dists.length - 1, Math.floor(dists.length * 0.75))] || maxDeg;

    if (maxDeg > 48 && coreSpanDeg > 32) {
      if (focusCoord) {
        cam.lat = +focusCoord[0].toFixed(2);
        cam.lon = +focusCoord[1].toFixed(2);
        cam.zoom = Math.max(minZ + 0.35, Math.min(4.2, Number.isFinite(cam.zoom) ? cam.zoom : 3.2));
      } else {
        cam.lat = +cLat.toFixed(2);
        cam.lon = +cLon.toFixed(2);
        cam.zoom = Math.max(minZ + 0.15, 3.15);
      }
      cam.pitch = Math.max(8, Math.min(32, Number(cam.pitch) || 20));
      cam.bearing = 0;
      sc.camera = cam;
      return;
    }

    const hasRoute = (sc.assets || []).some((a) => Array.isArray(a.path) && a.path.length >= 2 && ['unit_move', 'tapered_arrow', 'glowing_pipeline'].includes(a.type));
    const anchorLat = (focusCoord && !hasRoute) ? lerp(cLat, focusCoord[0], 0.72) : cLat;
    const anchorLon = (focusCoord && !hasRoute) ? lerpLon(cLon, focusCoord[1], 0.72) : cLon;
    const drift = sphAngDeg(cam.lat, cam.lon, anchorLat, anchorLon);
    if (drift > 10 || !Number.isFinite(cam.lat) || !Number.isFinite(cam.lon)) {
      cam.lat = +lerp(Number.isFinite(cam.lat) ? cam.lat : anchorLat, anchorLat, 0.88).toFixed(2);
      cam.lon = +lerpLon(Number.isFinite(cam.lon) ? cam.lon : anchorLon, anchorLon, 0.88).toFixed(2);
    }
    // Mobile-first 9:16 broadcast zoom scale: keeps globe filling 100% of frame & local cities large and clear
    const effSpan = lerp(coreSpanDeg, maxDeg, 0.35);
    const idealZoom = effSpan > 30 ? 3.15
      : effSpan > 20 ? 3.55
      : effSpan > 12 ? 4.05
      : effSpan > 6.5 ? 4.55
      : effSpan > 2.8 ? 5.05
      : 5.45;
    if (!Number.isFinite(cam.zoom) || cam.zoom < idealZoom - 0.35 || Math.abs(cam.zoom - idealZoom) > 0.65) {
      cam.zoom = +Math.max(minZ + 0.15, lerp(Number.isFinite(cam.zoom) ? cam.zoom : idealZoom, idealZoom, 0.84)).toFixed(2);
    }
    cam.pitch = Math.max(8, Math.min(32, Number(cam.pitch) || 22));
    cam.bearing = 0;
    sc.camera = cam;
  }

  const MODERN_ONLY_ICONS = new Set(['ai_brain', 'microchip', 'tower_5g', 'satellite', 'hacker_cyber', 'gps_jamming', 'missile_battery', 'nuclear_warhead', 'nuclear_plant', 'submarine_cable', 'drone_uav', 'fighter_jet', 'aircraft_carrier', 'nuclear_sub', 'tank_modern', 'radar_dish', 'air_defense', 'air_base', 'oil_rig', 'cyber_gears', 'nato_emblem', 'eu_emblem', 'asean_emblem', 'brics_emblem', 'opec_emblem', 'un_emblem']);

  function detectSceneEra(sc, proj) {
    const yStr = String(sc?.year || '').trim();
    const ctxTxt = `${proj?.topic || ''} ${sc?.title || ''} ${sc?.narration || ''}`;
    let numYear = null;
    if (/\bsm\b|\bbc\b|zaman\s+es|purba|prasejarah/i.test(`${yStr} ${ctxTxt}`)) {
      numYear = -1000;
    } else {
      const abadM = yStr.match(/abad\s*(?:ke-?)?(\d{1,2})/i);
      if (abadM) numYear = (parseInt(abadM[1], 10) - 1) * 100 + 50;
      else {
        const ym = yStr.match(/\b(1[0-9]{3}|[5-9][0-9]{2}|20[0-3][0-9])\b/);
        if (ym) numYear = parseInt(ym[1], 10);
      }
    }
    const hasHistKw = /\b(kesultanan|kerajaan|kekaisaran|dinasti|mongol|majapahit|sriwijaya|samudera\s+pasai|samudra\s+pasai|malaka|voc|kolonial|hindia\s+belanda|portugis|utsmani|ottoman|romawi|khilafah|jalur\s+sutra)\b/i.test(`${yStr} ${sc?.title || ''} ${sc?.narration || ''}`);
    const isExplicitModern = /\b(modern|202[0-9]|hari\s+ini|masa\s+kini|sekarang)\b/i.test(yStr) || (numYear !== null && numYear >= 1945);
    const isPreModern = !isExplicitModern && ((numYear !== null && numYear < 1945) || (numYear === null && hasHistKw));
    const isPreIndustrial = !isExplicitModern && ((numYear !== null && numYear < 1870) || (numYear === null && hasHistKw));
    return { numYear, isPreModern, isPreIndustrial };
  }

  function historicalTerritoryColor(iso, idx = 0) {
    if (['360', '458', '096', '626'].includes(iso)) return '#10b981'; // Emerald Nusantara / Malaka
    if (['156', '496'].includes(iso)) return '#dc2626'; // Imperial Crimson Mongol / Yuan
    if (['356', '586', '050', '144'].includes(iso)) return '#ea580c'; // Saffron Amber Gujarat / India
    if (['682', '887', '512', '818', '792', '364', '368'].includes(iso)) return '#eab308'; // Golden Caliphate / Middle East
    if (['620', '528', '724', '826', '250'].includes(iso)) return '#2563eb'; // Colonial Maritime Blue
    return ['#d97706', '#dc2626', '#10b981', '#2563eb'][idx % 4];
  }

  function extractMentionedPlaces(text) {
    const raw = String(text || '');
    const low = raw.toLowerCase();
    const hits = [];
    const seen = new Set();
    const addHit = (pos, meta) => {
      if (!meta || !Number.isFinite(meta.lat) || !Number.isFinite(meta.lon)) return;
      const key = `${Math.round(meta.lat * 2)}:${Math.round(meta.lon * 2)}`;
      if (seen.has(key)) return;
      seen.add(key);
      hits.push({ pos, meta });
    };
    const wps = Object.values(state.project?.waypoints || {});
    for (const w of wps) {
      if (!w?.name || w.name.length < 3) continue;
      const idx = low.indexOf(w.name.toLowerCase());
      if (idx >= 0) addHit(idx, w);
    }
    for (const item of SORTED_STRATEGIC_PLACES) {
      if (item.k.length < 4) continue;
      const m = item.rx.exec(low);
      if (m) addHit(m.index, { name: item.k.replace(/\b\w/g, (c) => c.toUpperCase()), lat: item.coord[0], lon: item.coord[1], kind: inferPlaceKind(item.k) });
    }
    for (const item of COUNTRY_WORD_PATTERNS) {
      if (item.kw.length < 4) continue;
      const m = item.rx.exec(low);
      if (m && COUNTRY_BY_ISO[item.iso]) {
        const c = COUNTRY_BY_ISO[item.iso];
        addHit(m.index, { name: c.name, lat: c.lat, lon: c.lon, kind: 'country', iso: c.iso });
      }
    }
    hits.sort((a, b) => a.pos - b.pos);
    return hits.map((h) => h.meta);
  }

  function autoChoreographScene(sc, rescaleToNewDuration = false) {
    const dur = Math.max(2.5, Number(sc.duration) || 5.0);
    const transSettle = Math.min(0.95, dur * 0.18);
    let actionSlot = 0;
    let hasFollow = false;
    const mapBeatAssets = [];
    (sc.assets || []).forEach((a, idx) => {
      if (a.type === 'hook_banner') {
        if (a.delay == null) a.delay = 0.10;
      } else if (['subregion_fill', 'flagpole', 'flag_token', 'map_label', 'pictogram', 'nato_unit', 'tactical_effect', 'population_cluster', 'ship_jam', 'strike_event', 'callout_stat', 'hud_line_chart', 'versus_card', 'threat_meter', 'news_badge', 'editorial_stamp'].includes(a.type)) {
        a.minDelay = +(transSettle * 0.25).toFixed(2);
        a.autoDelay = +(0.25 + Math.min(idx, 10) * 0.65).toFixed(2);
        a.staggerOffset = 0;
        mapBeatAssets.push(a);
      } else if (['unit_move', 'tapered_arrow', 'glowing_pipeline', 'border_trace'].includes(a.type)) {
        a.minDelay = +(transSettle * 0.45).toFixed(2);
        a.autoDelay = +(transSettle * 0.55 + actionSlot * 0.60).toFixed(2);
        a.staggerOffset = 0;
        if (rescaleToNewDuration && a.delay != null && a.delay > dur - 1.1) {
          a.delay = +Math.max(0.25, dur * 0.25).toFixed(2);
        }
        mapBeatAssets.push(a);
        actionSlot++;
      } else if (['range_ring', 'explosion'].includes(a.type)) {
        a.minDelay = +(transSettle * 0.55).toFixed(2);
        a.autoDelay = +(transSettle + 0.35).toFixed(2);
        a.staggerOffset = 0;
        mapBeatAssets.push(a);
      }
    });

    // Sequential One-by-One Beat Scheduler: cegah aset-aset muncul bersamaan di detik yang sama!
    // Tetap patuh urutan kata narasi (triggerWord), tapi beri jeda minimum antar kemunculan.
    if (mapBeatAssets.length > 0) {
      const timings = getSceneWordTimings(sc);
      const hasMatchedWord = (a) => {
        if (!a.triggerWord) return false;
        const n = String(a.triggerWord).toLowerCase().replace(/[^a-z0-9]/g, '');
        return n.length >= 2 && timings.some((w) => {
          const cw = w.word.toLowerCase().replace(/[^a-z0-9]/g, '');
          return cw === n || (cw.length >= 3 && (cw.startsWith(n) || (n.length >= 4 && cw.includes(n))));
        });
      };
      const resolved = mapBeatAssets.map((a, order) => ({
        a, order, baseT: resolveAssetDelay(sc, a), t: resolveAssetDelay(sc, a), matched: hasMatchedWord(a),
      })).sort((x, y) => (x.t - y.t) || (x.order - y.order));

      const maxSpanEnd = Math.max(1.2, dur - 0.95);
      const strictMinGap = Math.max(0.55, Math.min(0.95, (maxSpanEnd - 0.3) / Math.max(2, resolved.length)));
      for (let i = 1; i < resolved.length; i++) {
        const cur = resolved[i];
        const prevT = resolved[i - 1].t;
        if (cur.t - prevT < strictMinGap) {
          const nextT = +Math.min(maxSpanEnd, prevT + strictMinGap).toFixed(2);
          if (cur.matched) {
            cur.a.staggerOffset = +(nextT - cur.baseT).toFixed(2);
          } else {
            cur.a.delay = nextT;
          }
          cur.t = nextT;
        }
      }
    }

    // Compute movement durations AFTER beat start times are finalized
    (sc.assets || []).forEach((a) => {
      if (!['unit_move', 'tapered_arrow', 'glowing_pipeline', 'border_trace'].includes(a.type)) return;
      const d = resolveAssetDelay(sc, a);
      const isMissile = a.type === 'unit_move' && MISSILE_UNITS.has(a.unit);
      const isShipOrSub = a.type === 'unit_move' && SEA_UNITS.has(a.unit);
      const isTank = a.type === 'unit_move' && ['tank_modern', 'freight_train', 'military_convoy'].includes(a.unit);
      const rem = Math.max(1.4, dur - d - (isMissile ? 0.65 : 0.32));
      if (isShipOrSub) a.autoDuration = +Math.min(8.5, Math.max(3.2, rem * 0.88)).toFixed(2);
      else if (isTank) a.autoDuration = +Math.min(7.0, Math.max(2.8, rem * 0.78)).toFixed(2);
      else if (isMissile) a.autoDuration = +Math.max(1.5, Math.min(2.9, rem * 0.58)).toFixed(2);
      else a.autoDuration = +Math.max(1.8, Math.min(4.5, rem * 0.74)).toFixed(2);
      if (rescaleToNewDuration && a.duration && a.duration > rem) a.duration = a.autoDuration;
      if (sc.cameraMotion === 'follow_route' && !hasFollow && a.path?.length >= 2) {
        a.followPath = true;
        hasFollow = true;
      }
    });
  }

  function normalizeAiAsset(raw, sc, ti, ai) {
    if (!raw || typeof raw !== 'object') return null;
    let type = String(raw.type || '').trim();
    const id = `ai-${ti}-${ai}-${Date.now()}`, cam = sc.camera || { lat: 20, lon: 105 };
    const era = detectSceneEra(sc, state.project);
    const sceneTxt = `${sc.title || ''} ${sc.narration || ''}`;
    const base = {
      id,
      delay: raw.delay != null && Number.isFinite(Number(raw.delay)) ? Number(raw.delay) : undefined,
      triggerWord: typeof raw.triggerWord === 'string' && raw.triggerWord.trim() ? raw.triggerWord.trim() : undefined,
      duration: raw.duration != null && Number.isFinite(Number(raw.duration)) ? Number(raw.duration) : undefined,
    };
    if (type === 'hook_banner') { const hl = String(raw.headline || raw.text || raw.title || sc.title || '').trim(); return { ...base, type, headline: (!hl || hl.toUpperCase() === 'HEADLINE') ? sc.title : hl, subline: raw.subline || raw.subtitle || '', color: raw.color || '#dc2626', yPct: Number(raw.yPct) || 0.19 }; }
    if (type === 'hud_line_chart') { const rp = raw.points || raw.data || raw.values; if (!Array.isArray(rp) || rp.length < 2) return null; return { ...base, type, title: String(raw.title || sc.title), color: raw.color || '#facc15', xPct: Number(raw.xPct) || 0.5, yPct: Number(raw.yPct) || 0.56, points: rp.map((pt, idx) => ({ label: String(pt.label ?? pt.x ?? pt.year ?? `T${idx + 1}`), value: Number(pt.value ?? pt.y ?? 50) || 0 })) }; }
    if (type === 'callout_stat') { const v = String(raw.value || raw.stat || raw.number || raw.text || '').trim(); if (!v) return null; return { ...base, type, value: v, label: String(raw.label || raw.caption || '').trim(), color: raw.color || '#facc15', xPct: Number(raw.xPct) || 0.5, yPct: Number(raw.yPct) || 0.21 }; }
    if (type === 'subregion_fill') { const poly = extractPath({ path: raw.polygon || raw.coordinates || raw.points }); if (!poly || poly.length < 3) return null; return { ...base, type, polygon: poly, hatch: Boolean(raw.hatch), color: raw.color || '#10b981', label: raw.label || raw.name || '', opacity: Number(raw.opacity) || 0.48 }; }
    if (type === 'border_trace' || type === 'glowing_pipeline' || type === 'tapered_arrow') {
      const isMaritimeLine = type === 'glowing_pipeline' && (era.isPreIndustrial || /maritim|laut|samudra|rempah|sutra|pelayaran|selat|dagang/i.test(`${raw.label || ''} ${sceneTxt}`));
      const res = extractPathWithPins(raw, isMaritimeLine);
      if (!res) return null;
      return { ...base, type, path: res.path, waypointPins: res.waypointPins, style: raw.style || undefined, color: raw.color || (type === 'tapered_arrow' ? '#ea580c' : '#fbbf24'), secondaryColor: raw.secondaryColor || '#facc15', label: raw.label || raw.name || '', followPath: Boolean(raw.followPath) };
    }
    if (type === 'land_flood') {
      const presetName = detectFloodPreset(`${raw.preset || ''} ${raw.label || ''} ${sceneTxt}`) || 'sundaland';
      const preset = LANDMASS_PRESETS[presetName];
      return { ...base, type, preset: presetName, label: raw.label || preset.label, labelLat: preset.labelLat, labelLon: preset.labelLon, polygon: preset.polygon, seas: preset.seas, riseMeters: preset.riseMeters };
    }
    if (type === 'range_ring') { const { lat, lon } = extractLatLon(raw, cam, ai), km = Math.max(150, Math.min(12000, Number(raw.radiusKm ?? raw.radius ?? 1800) || 1800)); return { ...base, type, lat, lon, radiusKm: km, color: raw.color || '#ec4899', title: String(raw.title || raw.label || 'JANGKAUAN'), distanceLabel: String(raw.distanceLabel || `${Math.round(km).toLocaleString('id-ID')} KM`) }; }
    if (type === 'pictogram') {
      const { lat, lon } = extractLatLon(raw, cam, ai);
      const lbl = String(raw.label || raw.text || '').trim();
      let icon = resolveFuzzyIcon(`${lbl} ${raw.icon || raw.name || ''}`);
      // Prevent anachronistic modern icons (like Soviet base_star, mineral_crystal on spices, or ai_brain) in pre-modern historical scenes
      if (era.isPreModern && (MODERN_ONLY_ICONS.has(icon) || (icon === 'mineral_crystal' && /rempah|pala|cengkeh|cengkih|lada/i.test(`${lbl} ${sceneTxt}`)))) {
        const remapped = resolveFuzzyIcon(`${lbl} ${sceneTxt}`);
        icon = MODERN_ONLY_ICONS.has(remapped) ? 'crown_power' : remapped;
      }
      const HERO_ICONS = /nuclear|warhead|carrier|fortress|mosque|hindu|oil_rig|volcano|crown|satellite|factory|refugee|skull|crossed_swords|cannon|cavalry|missile_silo|jet|bomber|warship|cargo_ship/i;
      const autoScale = HERO_ICONS.test(icon) ? (ai === 0 ? 1.48 : 1.28) : (ai === 0 ? 1.32 : (ai % 3 === 1 ? 1.08 : 0.88));
      const finalScale = raw.scale != null && Number.isFinite(Number(raw.scale)) ? Math.max(0.75, Math.min(1.9, Number(raw.scale))) : autoScale;
      return { ...base, type, icon, lat, lon, label: lbl, scale: +finalScale.toFixed(2) };
    }
    if (type === 'population_cluster') { const { lat, lon } = extractLatLon(raw, cam, ai); return { ...base, type, lat, lon, count: Math.max(1, Math.min(16, Math.round(Number(raw.count) || 6))), label: String(raw.label || raw.text || '').trim(), color: raw.color || '#fef08a' }; }
    if (type === 'ship_jam') {
      const { lat, lon } = extractLatLon(raw, cam, ai);
      let unit = resolveFuzzyUnit(raw.unit || raw.kind || 'oil_tanker');
      if (era.isPreIndustrial) unit = 'sailing_ship';
      else if (!SEA_UNITS.has(unit)) unit = 'oil_tanker';
      return { ...base, type, lat, lon, count: Math.max(4, Math.min(14, Math.round(Number(raw.count) || 8))), unit, label: String(raw.label || raw.text || 'KAPAL TERJEBAK').trim(), scale: Number(raw.scale) || 1 };
    }
    if (type === 'strike_event') {
      const { lat, lon } = extractLatLon(raw, cam, ai);
      let targetUnit = resolveFuzzyUnit(raw.targetUnit || raw.unit || raw.kind || 'oil_tanker');
      if (era.isPreIndustrial && SEA_UNITS.has(targetUnit)) targetUnit = 'sailing_ship';
      return { ...base, type, lat, lon, targetUnit, label: String(raw.label || raw.text || '').trim(), scale: Number(raw.scale) || 1 };
    }
    if (type === 'unit_move') {
      let unit = resolveFuzzyUnit(raw.unit || raw.kind || raw.icon);
      if (era.isPreIndustrial) {
        if (SEA_UNITS.has(unit)) unit = 'sailing_ship';
        else {
          // Convert anachronistic medieval jets/missiles/tanks into a clean invasion tapered_arrow
          const res = extractPathWithPins(raw, false);
          if (!res) return null;
          return { ...base, type: 'tapered_arrow', path: res.path, waypointPins: res.waypointPins, color: '#dc2626', secondaryColor: '#facc15', label: raw.label || '', followPath: Boolean(raw.followPath) };
        }
      }
      const res = extractPathWithPins(raw, SEA_UNITS.has(unit));
      if (!res) return null;
      const flagIso = era.isPreModern ? undefined : (resolveCountryIsoSmart(raw.flagIso || raw.iso || raw.country) || undefined);
      return { ...base, type, unit, path: res.path, waypointPins: res.waypointPins, flagIso, explodeOnImpact: !era.isPreIndustrial && raw.explodeOnImpact !== false, followPath: Boolean(raw.followPath) };
    }
    if (type === 'explosion') {
      if (era.isPreIndustrial) return null;
      const { lat, lon } = extractLatLon(raw, cam, ai);
      return { ...base, type, lat, lon, scale: Number(raw.scale) || 1.1 };
    }
    if (type === 'tactical_effect') {
      const { lat, lon } = extractLatLon(raw, cam, ai);
      const validEff = ['radar_sweep', 'missile_intercept', 'crosshair_lock', 'sonar_ping', 'fire_smoke', 'mushroom_cloud', 'blockade_zone', 'cyber_pulse', 'storm_cyclone', 'earthquake_ripple', 'tsunami_wave', 'airstrike_barrage', 'no_fly_zone', 'a2ad_bubble', 'spotlight'];
      let ef = String(raw.effect || raw.kind || 'spotlight').toLowerCase();
      if (!validEff.includes(ef)) ef = 'spotlight';
      if (era.isPreIndustrial && ['radar_sweep', 'missile_intercept', 'crosshair_lock', 'sonar_ping', 'mushroom_cloud', 'cyber_pulse', 'airstrike_barrage', 'no_fly_zone', 'a2ad_bubble'].includes(ef)) {
        ef = /perang|meriam|konflik|serang|bakar/i.test(sceneTxt) ? 'fire_smoke' : (/blokade|tutup|hadang/i.test(sceneTxt) ? 'blockade_zone' : 'spotlight');
      }
      return { ...base, type, effect: ef, lat, lon, label: String(raw.label || raw.title || '').trim(), color: raw.color || undefined, scale: Number(raw.scale) || 1.0 };
    }
    if (type === 'threat_meter') { return { ...base, type, title: String(raw.title || 'LEVEL ANCAMAN'), status: String(raw.status || 'TINGGI'), level: Number(raw.level) || 80, xPct: Number(raw.xPct) || 0.5, yPct: Number(raw.yPct) || 0.21 }; }
    if (type === 'versus_card') { return { ...base, type, isoA: era.isPreModern ? undefined : resolveCountryIsoSmart(raw.isoA || raw.countryA), isoB: era.isPreModern ? undefined : resolveCountryIsoSmart(raw.isoB || raw.countryB), labelA: String(raw.labelA || raw.countryA || 'A'), labelB: String(raw.labelB || raw.countryB || 'B'), statA: String(raw.statA || ''), statB: String(raw.statB || ''), xPct: Number(raw.xPct) || 0.5, yPct: Number(raw.yPct) || 0.23 }; }
    if (type === 'news_badge') { return { ...base, type, text: String(raw.text || 'BREAKING'), subtext: String(raw.subtext || ''), color: raw.color || '#dc2626' }; }
    if (type === 'nato_unit') {
      if (era.isPreModern) {
        const { lat, lon } = extractLatLon(raw, cam, ai);
        return { ...base, type: 'pictogram', icon: 'cavalry_mongol', lat, lon, label: String(raw.label || 'PASUKAN').trim(), scale: 1 };
      }
      const { lat, lon } = extractLatLon(raw, cam, ai);
      return { ...base, type, affiliation: raw.affiliation || raw.side || 'friendly', symbol: raw.symbol || raw.unit || 'infantry', echelon: raw.echelon || '', label: String(raw.label || raw.name || '').trim(), lat, lon, scale: Number(raw.scale) || 1.0 };
    }
    if (type === 'editorial_stamp') {
      const t = String(raw.text || raw.label || '').trim();
      // Drop generic lazy "TERKONFIRMASI" filler stamps
      if (!t || /^terkonfirmasi$/i.test(t)) return null;
      return { ...base, type, text: t, color: raw.color || '#ef4444', xPct: Number(raw.xPct) || 0.5, yPct: Number(raw.yPct) || 0.23 };
    }
    if (type === 'flagpole' || type === 'flag_token') {
      const iso = resolveCountryIsoSmart(raw.iso || raw.country || raw.code);
      if (!iso) return null;
      const { lat, lon } = extractLatLon(raw, COUNTRY_BY_ISO[iso] || cam, ai);
      if (era.isPreModern) {
        const histIcon = resolveFuzzyIcon(`${raw.label || ''} ${sceneTxt}`);
        return { ...base, type: 'pictogram', icon: MODERN_ONLY_ICONS.has(histIcon) ? 'crown_power' : histIcon, lat, lon, label: String(raw.label || COUNTRY_BY_ISO[iso]?.name || '').trim(), scale: 1 };
      }
      return { ...base, type, lat, lon, iso, ringColor: raw.ringColor || '#fff' };
    }
    if (type === 'leader_cutout') { return { ...base, type, name: String(raw.name || raw.label || 'Tokoh').trim(), xPct: Number(raw.xPct) || (ai % 2 === 0 ? 0.28 : 0.72), yPct: Number(raw.yPct) || (ai % 2 === 0 ? 0.34 : 0.54), iso: era.isPreModern ? undefined : (resolveCountryIsoSmart(raw.iso || raw.country) || undefined), quote: raw.quote || raw.text || '' }; }
    if (type === 'map_label') { const lbl = String(raw.label || raw.name || raw.text || raw.title || '').trim(); if (!lbl) return null; const { lat, lon } = extractLatLon(raw, cam, ai); return { ...base, type, lat, lon, label: lbl, iso: era.isPreModern ? undefined : (resolveCountryIsoSmart(raw.iso || raw.country) || undefined), color: raw.color || '#facc15', offsetX: Number(raw.offsetX) || 0, offsetY: Number(raw.offsetY) || -34 }; }
    return null;
  }

  // Baca maksud gerak dari kalimat narasi: siapa/dari mana -> ke mana.
  // Contoh: "Laksamana Cheng Ho membawa banyak kapal ke Indonesia"
  //   -> asal Nanjing (Tiongkok), tujuan Indonesia.
  const ACTOR_ORIGINS = [
    [/cheng\s*ho|zheng\s*he/i, { name: 'Nanjing (Tiongkok)', lat: 32.06, lon: 118.80, kind: 'port', iso: '156' }],
    [/ibnu\s*batutah|ibn\s*battuta/i, { name: 'Tangier (Maroko)', lat: 35.78, lon: -5.81, kind: 'port' }],
    [/marco\s*polo/i, { name: 'Venezia', lat: 45.44, lon: 12.32, kind: 'port' }],
    [/vasco\s*da\s*gama/i, { name: 'Lisabon', lat: 38.72, lon: -9.14, kind: 'port' }],
    [/magellan|magelhaens/i, { name: 'Sevilla', lat: 37.39, lon: -5.99, kind: 'port' }],
    [/james\s*cook/i, { name: 'Plymouth', lat: 50.37, lon: -4.14, kind: 'port' }],
    [/\bvoc\b|belanda/i, { name: 'Amsterdam', lat: 52.37, lon: 4.90, kind: 'port' }],
    [/portugis/i, { name: 'Lisabon', lat: 38.72, lon: -9.14, kind: 'port' }],
    [/mongol|kubilai/i, { name: 'Pelabuhan Quanzhou (Tiongkok)', lat: 24.82, lon: 118.85, kind: 'port', iso: '156' }],
    [/gujarat/i, { name: 'Gujarat', lat: 21.65, lon: 72.15, kind: 'port' }],
    [/hadramaut/i, { name: 'Hadramaut', lat: 14.54, lon: 49.12, kind: 'port' }],
  ];
  // Deteksi apakah narasi benar-benar menggambarkan pergerakan/rute dari titik A ke titik B
  // (bukan narasi fokus satu lokasi/wilayah seperti kondisi lokal, sejarah tempat, atau sumber daya setempat).
  function hasMovementIntent(text) {
    const low = String(text || '').toLowerCase();
    if (/dari\s+[^,.]{2,40}?\s+(?:ke|menuju|sampai|hingga)\s+[^,.]{2,40}/i.test(low)) return true;
    return /\b(berlayar|berangkat|menuju|datang\s+(?:dari|ke)|tiba\s+di|mendarat\s+di|mengirim|dikirim|meluncur|meluncurkan|ekspedisi|pelayaran|menyebar(?:kan)?\s+(?:ke|dari|hingga)|menaklukkan|menyerang|menginvasi|invasi|ekspansi\s+(?:ke|menuju)|migrasi|berpindah|mengalir\s+(?:ke|dari)|menyeberang|mengarungi|menghubungkan|jalur\s+(?:dagang|perdagangan|rempah|pipa|laut|sutera|pasokan|ekspor)|rute\s+(?:dagang|laut|pelayaran|pasokan)|menghadang|memotong\s+jalur)\b/i.test(low);
  }
  function extractMovementIntent(text) {
    const raw = String(text || '');
    const low = raw.toLowerCase();
    if (!hasMovementIntent(low)) return null;
    const mentioned = extractMentionedPlaces(raw);
    let origin = null, dest = null;
    const dariM = low.match(/dari\s+([^,.]{2,40}?)\s+(?:ke|menuju|sampai)\s+([^,.]{2,40})/i);
    if (dariM) { origin = resolvePlaceMeta(dariM[1]); dest = resolvePlaceMeta(dariM[2]); }
    if (!dest) {
      const keM = low.match(/(?:\bke|menuju|sampai di|tiba di|mendarat di)\s+([a-z][a-z ]{2,30})/i);
      if (keM) {
        // Potong di kata penghubung, lalu coba frasa terpanjang yang dikenal katalog.
        let phrase = keM[1].split(/\s+(?:untuk|dengan|dan|agar|demi|membawa|menyebar)/)[0].trim();
        while (phrase && !dest) {
          dest = resolvePlaceMeta(phrase);
          if (dest) dest = { ...dest, name: phrase.replace(/\b\w/g, (c) => c.toUpperCase()) };
          phrase = phrase.split(' ').slice(0, -1).join(' ');
        }
      }
    }
    if (!origin) {
      for (const [rx, meta] of ACTOR_ORIGINS) if (rx.test(low)) { origin = { ...meta }; break; }
    }
    if (!origin && mentioned.length >= 2) origin = mentioned[0];
    if (!dest && mentioned.length >= 2) dest = mentioned[mentioned.length - 1];
    if (!origin || !dest) return null;
    if (sphAngDeg(origin.lat, origin.lon, dest.lat, dest.lon) < 2.5) return null;
    return { origin, dest };
  }

  // Perbaiki aset gerak yang rutenya tidak mulai/berakhir di tempat narasi.
  function repairRouteSemantics(sc) {
    const intent = extractMovementIntent(`${sc.title || ''}. ${sc.narration || ''}`);
    if (!intent) return;
    const seaIntent = /(kapal|armada|berlayar|pelayaran|laut|samudra|selat)/i.test(`${sc.title || ''} ${sc.narration || ''}`);
    (sc.assets || []).forEach((a) => {
      const isShip = a.type === 'unit_move' && SEA_UNITS.has(a.unit);
      if (!isShip && a.type !== 'tapered_arrow' && a.type !== 'glowing_pipeline') return;
      if (!Array.isArray(a.path) || a.path.length < 2) return;
      const p0 = a.path[0], p1 = a.path[a.path.length - 1];
      const startOk = sphAngDeg(p0[0], p0[1], intent.origin.lat, intent.origin.lon) <= 6;
      const endOk = sphAngDeg(p1[0], p1[1], intent.dest.lat, intent.dest.lon) <= 6;
      if (startOk && endOk) return;
      const metas = (seaIntent || isShip) ? routeMaritimeMetas([intent.origin, intent.dest]) : [intent.origin, intent.dest];
      a.path = buildMultiWaypointPath(metas, (seaIntent || isShip) ? 0 : 0.12);
      a.waypointPins = [intent.origin, intent.dest];
      a.followPath = true;
    });
    // Narasi gerak tapi tidak ada aset gerak sama sekali: buatkan kapalnya.
    const hasMove = (sc.assets || []).some((a) => a.type === 'unit_move' || a.type === 'tapered_arrow' || a.type === 'glowing_pipeline');
    if (!hasMove && seaIntent) {
      const metas = routeMaritimeMetas([intent.origin, intent.dest]);
      sc.assets.push({
        id: `intent-ship-${Date.now()}`, type: 'unit_move',
        unit: detectSceneEra(sc, state.project).isPreIndustrial ? 'sailing_ship' : 'cargo_ship',
        path: buildMultiWaypointPath(metas, 0), waypointPins: [intent.origin, intent.dest],
        followPath: true, autoDelay: 0.6,
      });
    }
  }

  const LANDMASS_PRESETS = {
    sundaland: {
      label: 'Sundaland', labelLat: 1.5, labelLon: 108.5, riseMeters: 120,
      camera: { lat: 2.0, lon: 109.0, zoom: 3.85, pitch: 20, bearing: 0 },
      polygon: [[16,101],[13,100.5],[9,99.5],[6,99],[3,98],[0,100],[-4,102],[-7,105],[-8.5,110],[-8.7,114.5],[-7,116],[-4,117],[-2,119],[1,119],[4,118],[7,117],[9,114],[12,110],[15,108],[17,104]],
      seas: [[-5,112,520],[8,110,560],[3,101,380],[-7.5,108,420],[5,106,460]],
    },
    sahul: {
      label: 'Sahul', labelLat: -8.0, labelLon: 140.0, riseMeters: 120,
      camera: { lat: -9.0, lon: 140.0, zoom: 3.9, pitch: 20, bearing: 0 },
      polygon: [[-1,131],[-3,136],[-5,141],[-7,146],[-9,149],[-11,146],[-13,142],[-15,140],[-17,141],[-19,146],[-22,149],[-25,147],[-28,140],[-26,133],[-22,129],[-17,126],[-12,130],[-8,131],[-4,132]],
      seas: [[-10,139,520],[-9,143,420],[-14,136,460]],
    },
  };
  function detectFloodPreset(text) {
    const low = String(text || '').toLowerCase();
    if (/sahul|papua[^.]{0,40}australia|australia[^.]{0,40}papua/.test(low)) return 'sahul';
    if (/sundaland|sunda\s*land|daratan[^.]{0,30}tenggelam|tenggelam[^.]{0,30}daratan|permukaan laut (naik|meningkat)|naiknya permukaan laut|air laut naik|es[^.]{0,20}mencair|mencairnya es|landas kontinen|laut jawa[^.]{0,30}(daratan|darat|kering)|zaman es[^.]{0,40}(berakhir|mencair|naik)/.test(low)) return 'sundaland';
    return null;
  }
  // Proses alam bukan pergerakan: buang panah/kapal, ganti ilustrasi air menutupi daratan.
  function repairProcessSemantics(sc) {
    const presetName = detectFloodPreset(`${sc.title || ''}. ${sc.narration || ''}`);
    if (!presetName) return;
    const preset = LANDMASS_PRESETS[presetName];
    sc.assets = (sc.assets || []).filter((a) => !['tapered_arrow', 'glowing_pipeline', 'unit_move', 'border_trace'].includes(a.type));
    if (!sc.assets.some((a) => a.type === 'land_flood')) {
      sc.assets.unshift({
        id: `flood-${presetName}-${Date.now()}`, type: 'land_flood', preset: presetName,
        label: preset.label, labelLat: preset.labelLat, labelLon: preset.labelLon,
        polygon: preset.polygon, seas: preset.seas, riseMeters: preset.riseMeters,
        delay: 0.35, duration: Math.max(3, (sc.duration || 6) - 0.8),
      });
    }
    sc.camera = { ...preset.camera };
    if (sc.cameraMotion === 'follow_route') sc.cameraMotion = 'tactical_drift';
  }

  function findNarrationWord(sc, candidates) {
    const words = (sc.narration || '').split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean);
    for (const cand of candidates || []) {
      const parts = String(cand || '').toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length >= 3);
      for (const part of parts) {
        const hit = words.find((w) => w === part || w.startsWith(part) || part.startsWith(w));
        if (hit) return hit;
      }
    }
    return null;
  }
  const MOVE_VERBS = ['berlayar', 'membawa', 'menuju', 'berangkat', 'melaju', 'bergerak', 'menyeberang', 'mengarungi', 'datang', 'tiba', 'menyerang', 'menginvasi', 'berdagang', 'menyebar', 'meluas', 'mundur', 'kembali'];
  const FLOOD_WORDS = ['mencair', 'naik', 'tenggelam', 'menenggelamkan', 'ditutupi', 'menutupi', 'banjir'];
  function assignNarrationTriggers(sc) {
    const intent = extractMovementIntent(`${sc.title || ''}. ${sc.narration || ''}`);
    for (const a of sc.assets || []) {
      if (a.type === 'hook_banner') continue;
      if (a.type === 'land_flood') {
        // Daratan utuh tampil sejak awal; air baru naik saat narasi menyebutnya.
        a.triggerWord = findNarrationWord(sc, FLOOD_WORDS) || a.triggerWord;
        delete a.delay;
        continue;
      }
      if (['unit_move', 'tapered_arrow', 'glowing_pipeline'].includes(a.type)) {
        // Gerakan mulai saat kata geraknya diucapkan, tiba saat tujuannya disebut.
        if (!a.triggerWord) a.triggerWord = findNarrationWord(sc, MOVE_VERBS)
          || findNarrationWord(sc, [intent?.origin?.name, a.label]);
        if (intent?.dest?.name) a.arriveWord = findNarrationWord(sc, [intent.dest.name]);
        if (a.triggerWord) delete a.delay;
        continue;
      }
      if (!a.triggerWord) {
        const cand = [a.label, a.title, a.headline,
          ...(a.waypointPins || []).map((p) => p.name)];
        const hit = findNarrationWord(sc, cand);
        if (hit) { a.triggerWord = hit; delete a.delay; }
      }
    }
  }

  function enrichScenesGuarantee(scs, baseIdx = 0) {
    scs.forEach((sc, localIdx) => {
      const si = baseIdx + localIdx;
      if (!Array.isArray(sc.highlights)) sc.highlights = [];
      if (!Array.isArray(sc.assets)) sc.assets = [];
      const era = detectSceneEra(sc, state.project);
      const txt = `${sc.title || ''} ${sc.narration || ''}`;
      const low = txt.toLowerCase();

      if(isDoc()){docDirect(sc,si);return;}
      if (!sc.highlights.length) {
        detectCountriesFromText(txt).forEach((iso, k) => sc.highlights.push({
          iso,
          color: era.isPreModern ? historicalTerritoryColor(iso, k) : (k === 0 ? '#dc2626' : '#2563eb'),
          flagFill: !era.isPreModern,
          opacity: era.isPreModern ? 0.52 : 0.64,
        }));
      } else if (era.isPreModern) {
        // Enforce historical non-anachronistic territory colors instead of modern national flags on pre-1945 empires
        sc.highlights.forEach((h, k) => {
          h.flagFill = false;
          h.color = historicalTerritoryColor(h.iso, k);
          h.opacity = 0.52;
        });
      }

      const focusMeta = sc.focusPlace ? resolvePlaceMeta(sc.focusPlace) : null;
      const mentioned = extractMentionedPlaces(txt);
      const primaryPlace = focusMeta || mentioned[0] || (sc.highlights[0] && COUNTRY_BY_ISO[sc.highlights[0].iso] ? { name: COUNTRY_BY_ISO[sc.highlights[0].iso].name, lat: COUNTRY_BY_ISO[sc.highlights[0].iso].lat, lon: COUNTRY_BY_ISO[sc.highlights[0].iso].lon } : { name: '', lat: sc.camera?.lat ?? 10, lon: sc.camera?.lon ?? 106 });
      const cLat = primaryPlace.lat, cLon = primaryPlace.lon;

      if (si === 0 && !sc.assets.some((a) => a.type === 'hook_banner')) {
        sc.assets.unshift({ id: 'enr-hook-0', type: 'hook_banner', headline: (state.project.title || sc.title || 'ANALISIS GEOPOLITIK').split(':')[0].trim().slice(0, 34), subline: sc.title.toUpperCase().slice(0, 32), color: '#dc2626', yPct: 0.19, delay: 0.10, duration: 3.1 });
      }

      // 1. Hormati eksplorasi koreografi AI (JANGAN hapus atau batasi aset AI!).
      // Hanya tambahkan elemen cadangan minimal jika scene benar-benar kosong melompong (0 aset peta).
      if (!sc.assets.length) {
        sc.assets.push({
          id: `enr-rng-${si}`, type: 'range_ring', lat: cLat, lon: cLon, radiusKm: 480,
          color: era.isPreModern ? '#f59e0b' : '#38bdf8',
          title: primaryPlace.name ? primaryPlace.name.toUpperCase().slice(0, 22) : 'TITIK FOKUS',
          autoDelay: 0.5,
        });
      }

      // 2. Jangan spam ikon-ikon kecil tambahan di luar koreografi AI!
      // Hanya tambahkan satu label lokasi utama jika scene belum punya aset peta sama sekali.
      const HUD_TYPES = new Set(['hook_banner', 'callout_stat', 'hud_line_chart', 'threat_meter', 'versus_card', 'news_badge', 'editorial_stamp', 'leader_cutout']);
      const mapCount = sc.assets.filter((a) => !HUD_TYPES.has(a.type)).length;
      if (mapCount === 0 && primaryPlace.name) {
        sc.assets.push({ id: `enr-lbl-${si}`, type: 'map_label', lat: cLat, lon: cLon, label: primaryPlace.name, color: '#facc15', autoDelay: 0.45 });
      }

      repairProcessSemantics(sc);
      repairRouteSemantics(sc);
      assignNarrationTriggers(sc);
      autoFrameScene(sc);
      autoChoreographScene(sc);
    });
    preloadProjectFlags(state.project);
  }

  // =========================================================================
  // 8. UI WIRING, INTERACTIVE 3D GLOBE DRAG/ZOOM, VIDEO RECORDER & 60FPS LOOP
  // =========================================================================
  const compCanvas = document.getElementById('compositeCanvas');
  const compCtx = compCanvas.getContext('2d');
  const logEl = document.getElementById('directorLog');
  let toastTimer = null;
  function showToast(m) {
    const b = document.getElementById('toastBox');
    b.textContent = m;
    b.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => b.classList.add('hidden'), 3200);
  }
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60) < 10 ? '0' : ''}${(s % 60).toFixed(1)}`;


  // Local storyboard cues. Gemini's raw drawing instructions are never executed.
  const artKinds=[
    ['cargo_ship','Kapal kontainer','sea',/\b(?:kapal(?: kapal)?(?: kargo| dagang| pengangkut| barang| kontainer| niaga)?|pelayaran|berlayar|perahu|armada dagang|kapalnya|kapal dagang|ship|ships|vessel|shipping)\b/],
    ['oil_tanker','Kapal tanker','sea',/\b(?:kapal )?(?:tanker|tangker|pengangkut minyak|pengangkut gas)\b/],
    ['warship_modern','Kapal perang','sea',/\b(?:kapal (?:perang|patroli|perusak|tempur)|fregat|korvet|armada laut|warship|destroyer)\b/],
    ['aircraft_carrier','Kapal induk','sea',/\b(?:kapal induk|aircraft carrier)\b/],
    ['nuclear_sub','Kapal selam','sea',/\b(?:kapal selam|submarine)\b/],
    ['sailing_ship','Kapal layar','sea',/\b(?:kapal (?:layar|kayu|dagang kuno)|pinisi|phinisi|bahtera|jung jawa|armada voc|kapal voc)\b/],
    ['airliner','Pesawat penumpang','air',/\b(?:pesawat|maskapai|penerbangan|airliner|airplane|plane)\b/],
    ['fighter_jet','Jet tempur','air',/\b(?:jet(?: tempur)?|pesawat (?:tempur|militer)|fighter jet)\b/],
    ['stealth_bomber','Pesawat pengebom','air',/\b(?:pesawat (?:pengebom|pembom|pembawa bom)|bomber)\b/],
    ['attack_drone','Drone','air',/\b(?:drone|nirawak|pesawat tanpa awak|uav)\b/],
    ['helicopter','Helikopter','air',/\b(?:helikopter|helicopter)\b/],
    ['freight_train','Kereta barang','ground',/\b(?:kereta|rel kereta|lokomotif|train|railway)\b/],
    ['tank_modern','Tank','ground',/\b(?:tank|panser|kendaraan lapis baja)\b/],
    ['bomb','Bom jatuh dan meledak','event',/\b(?:bom|pengeboman|pemboman|dibom|dibombardir|membom|mengebom|menjatuhkan bom|bombardir|bombing|bomb)\b/],
    ['explosion','Ledakan dan asap','event',/\b(?:ledakan|meledak|meledakkan|diledakkan|terjadi ledakan|explosion|exploded)\b/],
    ['ballistic_missile','Rudal melintas','event',/\b(?:peluru kendali|rudal|misil|missile|roket)\b/],
    ['volcano','Gunung meletus','terrain',/\b(?:meletus|letusan|erupsi|semburan lava|memuntahkan lava|eruption)\b/],
    ['pic:volcano','Gunung berapi','icon',/\b(?:gunung berapi|gunung api|vulkanik)\b/],
    ['pic:oil_barrel','Minyak bumi','icon',/\b(?:minyak bumi|minyak mentah|barel minyak|perminyakan|cadangan minyak)\b/],
    ['pic:gas_cylinder','Gas alam','icon',/\b(?:gas alam|gas bumi|lng)\b/],
    ['pic:factory','Pabrik','icon',/\b(?:pabrik|manufaktur|kawasan industri)\b/],
    ['pic:anchor_port','Pelabuhan','icon',/\b(?:pelabuhan|dermaga|bandar laut)\b/],
    ['pic:satellite','Satelit','icon',/\b(?:satelit|satellite)\b/],
    ['pic:radar_dish','Radar','icon',/\b(?:radar|antena parabola)\b/],
    ['pic:microchip','Mikrocip','icon',/\b(?:mikrocip|mikrochip|semikonduktor|chip komputer)\b/],
    ['pic:wheat','Pertanian','icon',/\b(?:gandum|hasil panen|padi|pertanian)\b/],
    ['pic:gold_bars','Emas','icon',/\b(?:cadangan emas|tambang emas|emas batangan)\b/],
    ['pic:water_dam','Bendungan','icon',/\b(?:bendungan|waduk)\b/],
    ['pic:hospital_cross','Rumah sakit','icon',/\b(?:rumah sakit|pusat kesehatan)\b/],
    ['pic:aid_package','Bantuan','icon',/\b(?:bantuan (?:medis|kemanusiaan|pangan)|paket bantuan)\b/],
    ['pic:oil_rig','Anjungan minyak','icon',/\b(?:pengeboran lepas pantai|anjungan minyak|platform pengeboran)\b/],
    ['pic:coal_cart','Batu bara','icon',/\b(?:batu bara|batubara)\b/],
    ['pic:timber_logs','Kayu dan hutan','icon',/\b(?:kayu gelondongan|hasil hutan|penebangan|hutan hujan)\b/],
    ['pic:mineral_crystal','Mineral','icon',/\b(?:mineral|tanah jarang|kristal)\b/],
    ['pic:power_bolt','Listrik','icon',/\b(?:listrik|pembangkit listrik|daya listrik)\b/],
    ['pic:nuclear_plant','Pembangkit nuklir','icon',/\b(?:pltn|reaktor nuklir|pembangkit nuklir)\b/],
    ['pic:submarine_cable','Kabel bawah laut','icon',/\b(?:kabel (?:bawah laut|serat optik|laut)|serat optik)\b/],
    ['pic:lithium_battery','Baterai litium','icon',/\b(?:baterai|litium|lithium)\b/],
    ['pic:nickel_ore','Bijih nikel','icon',/\b(?:nikel|bijih logam)\b/],
    ['pic:palm_oil','Kelapa sawit','icon',/\b(?:kelapa sawit|minyak sawit|perkebunan sawit)\b/],
    ['pic:money_usd','Dolar','icon',/\b(?:dollar|dolar|usd)\b/],
    ['pic:human_silhouette','Penduduk','icon',/\b(?:warga|jumlah penduduk|masyarakat|orang orang|pengungsi)\b/],
    ['pic:trade_route','Perdagangan','icon',/\b(?:perdagangan|barang ekspor|barang impor|peti kemas)\b/],
    ['pic:spice_clove','Rempah','icon',/\b(?:rempah|cengkih|cengkeh|pala)\b/],
    ['pic:gs_wind','Turbin angin','icon',/\b(?:turbin angin|kincir angin|pembangkit listrik tenaga angin|pltb)\b/],
    ['pic:gs_sun','Matahari','icon',/\b(?:sinar matahari|cahaya matahari|matahari|panas matahari)\b/],
    ['pic:gs_solar','Panel surya','icon',/\b(?:panel surya|sel surya|plts)\b/],
    ['pic:gs_cloud','Awan','icon',/\b(?:awan|mendung|gumpalan awan)\b/],
    ['pic:gs_rain','Hujan','icon',/\b(?:curah hujan|air hujan|hujan)\b/],
    ['pic:gs_vapor','Uap air','icon',/\b(?:penguapan|menguap|uap air|evaporasi)\b/],
    ['pic:gs_wave','Gelombang','icon',/\b(?:gelombang laut|ombak|tsunami|air laut|gelombang pasang)\b/],
    ['pic:gs_quake','Gempa','icon',/\b(?:gempa bumi|gempa tektonik|gempa|getaran seismik)\b/],
    ['pic:gs_forest','Hutan','icon',/\b(?:hutan|pepohonan|pohon|hutan bakau|hutan mangrove)\b/],
    ['pic:gs_city','Permukiman','icon',/\b(?:kota kota|permukiman|perumahan|perkotaan|gedung|rumah rumah|rumah penduduk|rumah warga)\b/],
    ['pic:gs_mountain','Pegunungan','icon',/\b(?:pegunungan|lereng gunung|puncak gunung|dataran tinggi|gunung es)\b/],
    ['pic:gs_drop','Air','icon',/\b(?:air tawar|air bersih|tetes air|air tanah|air minum|persediaan air|sumber air)\b/],
    ['pic:gs_scroll','Dokumen','icon',/\b(?:konvensi|dokumen|prasasti|naskah kuno|traktat|piagam|perjanjian tertulis)\b/],
    ['pic:gs_ice','Es','icon',/\b(?:lapisan es|lapisan salju|gletser|salju|es kutub)\b/],
    ['pic:gs_storm','Badai','icon',/\b(?:badai tropis|siklon|angin topan|badai|topan)\b/],
    ['pic:gs_bridge','Jembatan','icon',/\b(?:jembatan gantung|jembatan)\b/],
    ['pic:handshake','Kesepakatan','icon',/\b(?:perjanjian|kesepakatan|perdamaian|gencatan senjata)\b/]
  ];
  const artDict=new Map(artKinds.map(([id,label,group,pattern])=>[id,{id,label,group,pattern}]));
  const artMenu=$id('artType');
  for(const [id,label] of [['auto','Otomatis dari narasi'],['off','Tanpa ilustrasi'],...artKinds])artMenu.add(new Option(label,id));
  function artPick(sc){
    const mode=sc.artMode||'auto',txt=cleanName(sc.narration);
    if(mode==='off')return null;
    const forced=artDict.get(mode);
    const matches=new Map();
    for(const item of artDict.values()){
      const hit=item.pattern.exec(txt);if(!hit)continue;
      const left=txt.slice(0,hit.index),right=txt.slice(hit.index+hit[0].length);
      if(/\b(?:tanpa|tidak ada|tak ada|bukan|tidak pernah|belum ada|tidak|tak|belum|batal|mencegah|menghindari|bebas dari)(?: lagi| terjadi| membawa| ditemukan| ada| pernah)? $/.test(left))continue;
      if(['event','terrain'].includes(item.group)&&(/\b(?:ancaman|kemungkinan|risiko|resiko|menangkal|bahaya|dugaan|mencegah|potensi|anti|penangkal|pertahanan|menjinakkan|dijinakkan|gagal|tak|tidak|belum|andai|jika|bila|bisa|dapat|akan|mungkin|tanpa)\b(?: \w+){0,4} $/.test(left)||/^ (?:penduduk|populasi|waktu|demografi|ekonomi|harga|permintaan|jumlah|data|informasi|viral|air|asap|tidak|tak|gagal|belum|dijinakkan|yang tidak|yang belum)\b/.test(right)))continue;
      matches.set(item.id,{...item,cue:hit[0],word:left.trim()?left.trim().split(' ').length:0});
    }
    if(!forced&&(sc.assets||[]).some(a=>/^(unit_move|strike_event|ship_jam|explosion|pictogram)$/.test(a.type)))return null;
    const find=keys=>keys.map(k=>matches.get(k)).find(Boolean);
    const air=find(['stealth_bomber','fighter_jet','attack_drone','helicopter','airliner']);
    const sea=find(['aircraft_carrier','nuclear_sub','warship_modern','sailing_ship','oil_tanker','cargo_ship']);
    const explosion=matches.get('explosion'),bomb=matches.get('bomb'),missile=matches.get('ballistic_missile');
    const impact=/\b(?:meledak|hantam|menghantam|menghancurkan|ledakan|mengenai|diledakkan|terkena|menyambar)\b/.test(txt)&&!/\b(?:gagal|belum|tak|tidak|tanpa|nyaris) (?:meledak|menghantam|mengenai|ledakan)\b/.test(txt);
    const subject=[sea,air,find(['tank_modern','freight_train'])].filter(Boolean).sort((a,b)=>(a.word+(a.cue==='pelayaran'?99:0))-(b.word+(b.cue==='pelayaran'?99:0)))[0];
    let picked=forced?(matches.get(mode)||forced):find(['volcano','bomb','ballistic_missile','explosion'])||subject||[...matches.values()].find(m=>m.group==='icon');
    if(!picked)return null;
    if(!forced){
      if(sc.water&&(picked.group==='icon'||sc.effect&&picked.group!=='sea'))return null;
      if((picked.id==='bomb'||picked.id==='ballistic_missile')&&/\b(?:bom|rudal|misil)(?: \w+){0,3} (?:gagal|belum|tak|tidak|berhasil dicegat|dijinakkan|dicegat|disita)\b/.test(txt))return air?{id:air.id,word:air.word,cue:air.cue}:null;
      if(picked.id==='bomb'&&!impact&&!/\b(?:jatuh|menjatuhkan|dijatuhkan|dilepas|menghujani|menggempur|mengebom|membom|diserang|dibom|dibombardir|pengeboman|pemboman|bombardir|bombing|dihantam|diledakkan)\b/.test(txt)){
        if(air)return {id:air.id,word:air.word,cue:air.cue};
        return {id:'bomb',displayOnly:true,word:picked.word,cue:picked.cue};
      }
      if(picked.id==='cargo_ship'&&/\b(?:abad|kolonial|kerajaan|niaga kuno|kesultanan|voc|rempah|kuno|majapahit|sriwijaya)\b/.test(txt))picked={...picked,id:'sailing_ship'};
    }
    const showBlast=picked.id==='explosion'||picked.id==='bomb'||(picked.id==='ballistic_missile'&&impact);
    let companion=null;
    if(picked.id==='bomb'&&air)companion=air.id;
    if(picked.id==='explosion'&&sea&&/\b(?:di kapal|kapal .{0,25}meledak|terjadi ledakan di atas)\b/.test(txt))companion=sea.id;
    return {id:picked.id,cue:picked.cue||'',word:picked.word??-1,blast:showBlast,companion,hitWord:explosion?.word??-1};
  }
  function singleArt(sc){
    const choice=artPick(sc);if(!choice){delete sc.illustration;return;}
    const duration=Math.max(1,Number(sc.duration)||4),group=artDict.get(choice.id).group;
    const words=getSceneWordTimings(sc),effect=group==='event'&&!choice.displayOnly;
    const rise=Math.min(duration*.39,sc.cameraMotion==='orbital_dive'?(sc.docFly||1.4)*.74:(sc.docFly||1)*.58);
    const timed=words[choice.word]?.start;
    const at=timed??Math.max(rise,duration*.2);
    const wants=choice.id==='explosion'?0:effect?.85:.16;
    const latest=Math.max(.08,duration-(effect?(wants+.68):Math.min(1.75,duration*.51)));
    const auto=bound(Math.max(rise,at-(effect?.09:.28)),.05,latest);
    const start=sc.artDelay!=null?bound(+sc.artDelay||0,0,Math.max(0,duration-.35)):auto;
    const remaining=duration-start;
    const hit=choice.hitWord>=0&&sc.artDelay==null?words[choice.hitWord]?.start:null;
    let impact=choice.id==='explosion'?start:bound(hit??(start+Math.min(1.4,remaining*.54)),start+Math.min(.58,remaining*.49),duration-Math.min(.85,remaining*.36));
    sc.illustration={...choice,start:+start.toFixed(3),end:duration,impact:+impact.toFixed(3),scale:bound(Number(sc.artScale)||1,.65,1.5)};
  }

  // Plan in words so TTS, uploaded audio and text-only drafts can use the same instructions.
  const artOptions=()=>[...artDict.values()].map(it=>it.id+'='+it.label).join(', ');
  function illustrationBrief(){
    return [
      'Anda juga menyutradarai ilustrasi. Untuk setiap adegan buat array illustrations. Pilih sendiri objek, frasa masuk, susunan, posisi, dan frasa keluar sesuai arti narasi. Jangan menulis konfigurasi teknis, koordinat objek, atau detik.',
      visualBrief(),
      'ATURAN ILUSTRASI BENDA (WAJIB, TERPISAH DARI ELEMEN AKTIF): setiap adegan wajib punya minimal 2 ILUSTRASI BENDA di array illustrations — gambar benda nyata dari katalog (kapal, pesawat, crane/pelabuhan, tong minyak, kereta, gunung, dsb.), tampil besar dan bergerak mengikuti kalimat. Judul, subtitle, inset, zona, rute, panah, dan penanda BUKAN ilustrasi dan tidak dihitung. illustrations [] DILARANG. id wajib persis dari katalog di bawah; bila benda persisnya tidak ada, pilih benda katalog terdekat yang masih masuk akal dalam adegan itu. Sebutkan kedua benda itu secara konkret di dalam narration adegan yang sama.',
      'ATURAN ELEMEN AKTIF (WAJIB): setiap adegan wajib punya minimal 4 elemen aktif yang terlihat dan bergerak/berubah selama adegan, terikat kalimat narasi. Elemen aktif misalnya aset bergerak, garis rute tergambar, zona arsiran berdenyut, penanda lokasi berdenyut, angka raksasa muncul, judul adegan, inset peta mengikuti kamera, panah aliran, bidang negara menyala bertahap, subtitle karaoke. Kamera bergerak dan elemen statis tempelan TIDAK dihitung. Rencanakan elemen itu di field elements tiap adegan (lihat struktur JSON) dan pastikan illustrations ikut menyumbang elemen bila ada subjek nyata dari katalog: sebutkan benda dan aksi nyata di dalam kalimat, satu entri per objek di adegan yang SAMA, tampil bersama bila berinteraksi, berurutan untuk urutan waktu. Ilustrasi benda tidak boleh diganti rute/zona/penanda/panah/angka.',
      'id persis dari katalog ini. '+artOptions()+'.',
      'cue wajib berupa kutipan berurutan yang sama persis dari narration adegan ini, diawali nama subjek atau peristiwa, misalnya "kapal tanker" atau "helikopter". Gunakan frasa spesifik yang membedakan objek. occurrence nomor kemunculan mulai dari 1 jika frasa berulang. Jangan gunakan judul atau nama lokasi sebagai pengganti cue.',
      'mode bersama mempertahankan subjek sebelumnya di layar. mode lanjut mengganti subjek sebelumnya saat frasa baru diucapkan. untilCue opsional merupakan frasa narasi sesudah cue, tempat berhenti menampilkan objek. Gunakan string kosong bila objek tetap tampil. Pilih slot atas, tengah, atau bawah, hindari tumpang tindih. Gunakan arah kiri atau kanan hanya jika relevan.',
      'Gambarkan tindakan yang benar-benar diceritakan. Hilangkan ancaman, penyangkalan, metafora, benda yang tidak ada dan dugaan. Untuk bom atau rudal isi impactCue hanya jika narasi menyatakan ledakan terjadi. Salin kata persis seperti "meledak" dan jangan buat entri ledakan kedua untuk kejadian yang sama. Untuk objek jamak, bedakan frasa masing-masing. Untuk penguapan, aliran sungai dan salinitas, utamakan animasi peta bawaan.',
      'Contoh dengan narration "Kapal tanker berlayar saat helikopter melintas di atasnya." menghasilkan illustrations [{"id":"oil_tanker","cue":"Kapal tanker","mode":"bersama","slot":"bawah","untilCue":"","impactCue":""},{"id":"helicopter","cue":"helikopter","mode":"bersama","slot":"atas","untilCue":"","impactCue":""}]. Jangan salin contoh jika tidak sesuai.'
    ].join('\n');
  }
  const phraseParts=txt=>cleanName(txt).split(' ').filter(Boolean);
  function findCue(tokens,phrase,after=0,n=1){
    const p=phraseParts(phrase);
    if(!p.length||p.length>30)return null;
    for(let i=after;i<=tokens.length-p.length;i++){
      if(p.every((w,k)=>w===tokens[i+k])&&--n<=0)return {i,end:i+p.length,phrase:p.join(' ')};
    }
    return null;
  }
  const synonyms={
    cargo_ship:/\b(?:kapal niaga|kapal peti kemas|kapal pengangkut|bahtera dagang|kapal dagang|kapal barang|kapal kontainer|kapal kargo|kapal laut|armada dagang|kapal|kapal kargo besar|kontainer terapung|perahu|pelaut|kapal tersebut|kapal ini|kapal itu)\b/,
    warship_modern:/\b(?:kapal angkatan laut|armada militer|kapal pengawal|frigat|korvet|kapal penjaga pantai|kapal patroli|kapal angkatan bersenjata)\b/,
    oil_tanker:/\b(?:kapal minyak|kapal pengangkut bbm|tanker minyak|kapal pembawa minyak|kapal pengangkut lng|kapal pengangkut bahan bakar)\b/,
    airliner:/\b(?:burung besi|angkutan udara|pesawat komersial|pesawat sipil|pesawat kargo|penerbangan komersial)\b/,
    helicopter:/\b(?:heli|helikopter penyelamat|helikopter patroli|heli tempur)\b/,
    fighter_jet:/\b(?:pesawat pemburu|jet militer|skuadron tempur|pesawat pencegat)\b/,
    attack_drone:/\b(?:wahana nirawak|pesawat tanpa pilot|drone pengintai)\b/,
    sailing_ship:/\b(?:kapal niaga kuno|kapal penjelajah|layar terkembang|kapal dagang abad|kapal pinisi)\b/,
    freight_train:/\b(?:rangkaian gerbong|kereta pengangkut|jalur rel|kereta api)\b/,
    'pic:oil_barrel':/\b(?:minyak|migas|kilang minyak|barel|bbm|bahan bakar)\b/,
    'pic:factory':/\b(?:industri|kilang|pengolahan|pusat produksi|pabrik pengolahan|manufaktur)\b/,
    'pic:anchor_port':/\b(?:pelabuhan|terminal peti kemas|dermaga|bandar niaga|pelabuhan peti kemas)\b/,
    'pic:gold_bars':/\b(?:emas|batangan emas)\b/,
    'pic:wheat':/\b(?:gandum|pangan|hasil pertanian|beras|ladang)\b/,
    'pic:handshake':/\b(?:kerja sama|bekerja sama|berdamai|menandatangani|sepakat|perundingan)\b/,
    'pic:aid_package':/\b(?:bantuan|logistik|pasokan darurat|paket pangan)\b/,
    'pic:volcano':/\b(?:gunung api|gunung berapi|kawah|kaldera)\b/
  };
  const invalidBefore=/\b(?:tanpa|tidak ada|tak ada|belum ada|bukan|tidak|belum|tak|nihil|menghindari|mencegah|dibatalkan|bebas dari|ketiadaan|dilarang|tak ditemukan|tidak terlihat)(?: satu pun| terjadi| adanya| ada| sebuah| lagi| ditemukan| pernah| terlihat| membawa| mengirim| melibatkan| meluncurkan| tampak| mengalami){0,3}$/;
  const riskyBefore=/\b(?:tidak|tak|jangan|gagal|belum|tanpa|jika|kalau|seandainya|bila|andai|bakal|akan|mungkin|dapat|hampir|nyaris|potensi|risiko|resiko|ancaman|isu|kekhawatiran|dugaan|anti|mencegah|dicegah|menghindari|menjinakkan|penjinakan|kemungkinan|bahaya|waspada|berpotensi|dikhawatirkan|rawan|bisa|antisipasi|menangkal)\b(?: \w+){0,5}$/;
  const riskyAfter=/^(?:(?:yang|tersebut|itu|ini|sudah|berhasil|akhirnya|lalu|sedang|sempat|dapat|tidak jadi|di sana|di lokasi|di kapal|telah|masih) ){0,4}(?:tak|tidak|belum|gagal|dijinakkan|dicegat|disita|diamankan|palsu|nyaris|dicegah|hampir|dihindari|hanya ancaman|bohong)\b/;
  const unrelated=/^(?:penduduk|populasi|waktu|demografi|ekonomi|harga|permintaan|jumlah|data|informasi|viral|emosi|air|asap|kelahiran|transaksi|pendapatan|pengguna|wisatawan|penjualan|kemarahan|teknologi|komentar|konsumsi)\b/;
  function cueContext(tokens,start,end){
    const left=tokens.slice(Math.max(0,start-10),start).join(' ').split(/\b(?:namun|tetapi|lalu|sedangkan|melainkan|kemudian|sementara|setelahnya|sebaliknya)\b/).at(-1).trim();
    const right=tokens.slice(end,end+10).join(' ').split(/\b(?:namun|tetapi|lalu|sedangkan|melainkan|kemudian|sementara)\b/)[0].trim();
    return {left,right};
  }
  function usableArtCue(tokens,c,id,ai){
    const item=artDict.get(id);if(!item||!c)return false;
    const hit=item.pattern.exec(c.phrase)||(ai&&synonyms[id]?.exec(c.phrase));
    if(!hit)return false;
    const offset=phraseParts(c.phrase.slice(0,hit.index)).length;
    if(offset>3)return false;
    const i=c.i+offset,end=i+phraseParts(hit[0]).length;
    const {left,right}=cueContext(tokens,i,end);
    if(invalidBefore.test(left)||/^(?:(?:ini|itu|tersebut|yang) )?(?:tidak ada|tak ada|tak terlihat|tidak terlihat|tak pernah ada|belum ada)\b/.test(right))return false;
    if(['event','terrain'].includes(item.group)){
      if(riskyBefore.test(left)||riskyAfter.test(right)||unrelated.test(right))return false;
      if(/\b(?:tanpa|tak|tidak|belum|gagal|bukan|jika|ancaman|nyaris|hampir)\b/.test(c.phrase))return false;
      if(id==='bomb'&&/\b(?:dijinakkan|dicegat|disita|gagal|dinonaktifkan|tidak meledak|tak meledak|belum meledak)\b/.test(right))return false;
    }
    if(/\b(?:ibarat|bagaikan|metafora|diumpamakan|bak|layaknya)(?: \w+){0,2}$/.test(left))return false;
    if(id==='pic:gs_quake'||id==='pic:gs_storm'||id==='pic:gs_wave'&&c.phrase==='tsunami'){
      if(riskyBefore.test(left)||riskyAfter.test(right))return false;
    }
    if(id==='pic:gs_bridge'&&/^(?:perdagangan|budaya|persahabatan|ekonomi|diplomasi)/.test(right))return false;
    if(id==='pic:gs_forest'&&/^hujan/.test(right)||id==='pic:gs_rain'&&/\bhutan$/.test(left))return false;
    if(id==='pic:gs_cloud'&&/\b(?:komputasi|penyimpanan|server)$/.test(left))return false;
    if(id==='pic:power_bolt'&&/^tenaga angin/.test(right))return false;
    if(id==='pic:gs_vapor'&&/\b(?:uang|dana|harapan|anggaran|peluang)\b/.test(left))return false;
    if(id==='pic:gs_wave'&&/\b(?:pengungsi|penduduk|manusia|wisatawan|panas)\b/.test(right))return false;
    if(id==='volcano'&&/\b(?:perang|konflik|kerusuhan|protes|pertempuran|emosi)\b/.test(left+' '+right))return false;
    if(id==='bomb'&&/\b(?:waktu|harga|kalori|berita|demografi|penduduk)\b/.test(right)||id==='explosion'&&/\b(?:harga|kelahiran|populasi|ekonomi|permintaan|penduduk|jumlah|penjualan)\b/.test(left))return false;
    if(id==='pic:factory'&&/pabrik (?:alami|garam alami)|pabrik garam raksasa/.test(tokens.join(' ')))return false;
    if(id==='cargo_ship'&&/^(?:tanker|tangker|perang|selam|induk|layar|patroli)\b/.test(tokens.slice(i+1,i+3).join(' ')))return false;
    if(id==='airliner'&&/^(?:tempur|pembom|pengebom|tanpa awak|militer)\b/.test(tokens.slice(i+1,i+3).join(' ')))return false;
    return true;
  }
  // [Ilustrasi] Nama aset dari model dipetakan toleran ke katalog:
  // alias Indonesia/Inggris dan nama mirip tidak lagi dibuang diam-diam.
  const artAliases={
    kapal:'cargo_ship',kapal_kargo:'cargo_ship',kapal_kontainer:'cargo_ship',kapal_dagang:'cargo_ship',kapal_niaga:'cargo_ship',container_ship:'cargo_ship',cargo:'cargo_ship',ship:'cargo_ship',vessel:'cargo_ship',perahu:'cargo_ship',
    tanker:'oil_tanker',kapal_tanker:'oil_tanker',kapal_minyak:'oil_tanker',lng_carrier:'oil_tanker',
    kapal_perang:'warship_modern',warship:'warship_modern',frigat:'warship_modern',korvet:'warship_modern',kapal_patroli:'warship_modern',
    kapal_induk:'aircraft_carrier',carrier:'aircraft_carrier',kapal_selam:'nuclear_sub',submarine:'nuclear_sub',
    kapal_layar:'sailing_ship',pinisi:'sailing_ship',pesawat:'airliner',pesawat_penumpang:'airliner',airplane:'airliner',plane:'airliner',
    jet_tempur:'fighter_jet',pesawat_tempur:'fighter_jet',jet:'fighter_jet',pesawat_pengebom:'stealth_bomber',bomber:'stealth_bomber',
    drone:'attack_drone',helikopter:'helicopter',heli:'helicopter',kereta:'freight_train',kereta_barang:'freight_train',train:'freight_train',
    tank:'tank_modern',bom:'bomb',ledakan:'explosion',rudal:'ballistic_missile',misil:'ballistic_missile',roket:'ballistic_missile',
    gunung_berapi:'pic:volcano',gunung_api:'pic:volcano',volcano:'volcano',tong_minyak:'pic:oil_barrel',minyak:'pic:oil_barrel',oil_barrel:'pic:oil_barrel',barel_minyak:'pic:oil_barrel',
    gas:'pic:gas_cylinder',lng:'pic:gas_cylinder',pabrik:'pic:factory',factory:'pic:factory',pelabuhan:'pic:anchor_port',dermaga:'pic:anchor_port',port:'pic:anchor_port',crane:'pic:anchor_port',derek:'pic:anchor_port',
    satelit:'pic:satellite',radar:'pic:radar_dish',chip:'pic:microchip',mikrocip:'pic:microchip',gandum:'pic:wheat',pangan:'pic:wheat',emas:'pic:gold_bars',
    bendungan:'pic:water_dam',waduk:'pic:water_dam',rumah_sakit:'pic:hospital_cross',bantuan:'pic:aid_package',anjungan_minyak:'pic:oil_rig',
    batu_bara:'pic:coal_cart',batubara:'pic:coal_cart',kayu:'pic:timber_logs',mineral:'pic:mineral_crystal',listrik:'pic:power_bolt',
    nuklir:'pic:nuclear_plant',kabel_bawah_laut:'pic:submarine_cable',baterai:'pic:lithium_battery',nikel:'pic:nickel_ore',sawit:'pic:palm_oil',
    dolar:'pic:money_usd',penduduk:'pic:human_silhouette',warga:'pic:human_silhouette',perdagangan:'pic:trade_route',kontainer:'pic:trade_route',peti_kemas:'pic:trade_route',
    rempah:'pic:spice_clove',turbin_angin:'pic:gs_wind',matahari:'pic:gs_sun',panel_surya:'pic:gs_solar',awan:'pic:gs_cloud',hujan:'pic:gs_rain',
    uap:'pic:gs_vapor',gelombang:'pic:gs_wave',ombak:'pic:gs_wave',gempa:'pic:gs_quake',hutan:'pic:gs_forest',pohon:'pic:gs_forest',
    kota:'pic:gs_city',gedung:'pic:gs_city',permukiman:'pic:gs_city',pegunungan:'pic:gs_mountain',gunung:'pic:gs_mountain',air:'pic:gs_drop',
    dokumen:'pic:gs_scroll',perjanjian:'pic:handshake',kesepakatan:'pic:handshake',jembatan:'pic:gs_bridge',badai:'pic:gs_storm',es:'pic:gs_ice'
  };
  function resolveArtId(raw){
    let id=docString(raw,60).toLowerCase().trim().replace(/[\s-]+/g,'_');
    if(artDict.has(id))return id;
    if(artDict.has('pic:'+id))return 'pic:'+id;
    if(id.startsWith('pic_')&&artDict.has('pic:'+id.slice(4)))return 'pic:'+id.slice(4);
    if(artAliases[id])return artAliases[id];
    const bare=id.replace(/^pic:/,'');
    for(const key of artDict.keys())if(key.replace(/^pic:/,'')===bare)return key;
    for(const [alias,target] of Object.entries(artAliases))if(bare.includes(alias)||alias.includes(bare))return target;
    return '';
  }
  function looseCue(tokens,cue,id){
    const exact=findCue(tokens,cue,0,1);
    if(exact&&usableArtCue(tokens,exact,id,true))return exact;
    // Cue tidak persis: cari kata benda katalog/sinonim terdekat di narasi.
    const item=artDict.get(id),line=tokens.join(' ');
    for(const rx of [item?.pattern,synonyms[id]]){
      if(!rx)continue;
      const m=new RegExp(rx.source,'g').exec(line);
      if(!m)continue;
      const i=phraseParts(line.slice(0,m.index)).length;
      const pos={phrase:m[0],i,end:i+phraseParts(m[0]).length};
      if(usableArtCue(tokens,pos,id,true))return pos;
    }
    // Terakhir: cue ada di narasi walau polanya tidak cocok — terima,
    // asal bukan penyangkalan. Ilustrasi tidak boleh hilang diam-diam.
    if(exact&&!invalidBefore.test(cueContext(tokens,exact.i,exact.end).left))return exact;
    return null;
  }
  function illustrationInstructions(list,narration){
    if(!Array.isArray(list))return null;
    const t=phraseParts(narration),out=[];
    for(const a of list.slice(0,72)){
      const id=resolveArtId(a?.id||a?.type||a?.name||a?.label);
      if(!id)continue;
      const cue=docString(a.cue||a.phrase,150);
      const pos=looseCue(t,cue,id);
      if(!pos)continue;
      const last=findCue(t,docString(a.untilCue,130),pos.i+1);
      const impact=findCue(t,docString(a.impactCue,120),pos.i);
      const slot=['atas','tengah','bawah'].includes(a.slot)?a.slot:'';
      const dir=['kiri','kanan'].includes(a.direction)?a.direction:'';
      out.push({id,cue:pos.phrase,occurrence:1,mode:a.mode==='lanjut'?'lanjut':'bersama',slot,direction:dir,
        untilCue:last?.phrase||'',impactCue:usableArtCue(t,impact,'explosion',true)?impact.phrase:''});
    }
    // Daftar kosong/salah semua bukan lagi penolakan: plan kosong memicu
    // ilustrasi bawaan renderer, bukan adegan tanpa ilustrasi.
    return {text:cleanName(narration),items:out};
  }
  function localIllustrations(sc,tokens){
    if((sc.assets||[]).some(a=>/^(unit_move|strike_event|ship_jam|explosion|pictogram)$/.test(a.type)))return [];
    const items=[],line=tokens.join(' ');
    for(const kind of artDict.values()){
      if(sc.water&&(sc.effect&&kind.group!=='sea'))continue;
      const counts=new Map();
      for(const hit of line.matchAll(new RegExp(kind.pattern.source,'g'))){
        const cue=hit[0],occurrence=(counts.get(cue)||0)+1;counts.set(cue,occurrence);
        const i=phraseParts(line.slice(0,hit.index)).length;
        const pos={phrase:cue,i,end:i+phraseParts(cue).length};
        if(!usableArtCue(tokens,pos,kind.id,false))continue;
        const prev=items.find(a=>a.id===kind.id);
        if(prev&&i-prev.index<6)continue;
        if(cue==='pelayaran'&&(/\b(?:jalur|rute|keselamatan|lalu lintas|industri|jalur utama)$/.test(tokens.slice(Math.max(0,i-3),i).join(' '))||/\b(?:kapal|tanker|perahu|berlayar|pesawat|helikopter|pelabuhan)\b/.test(line)))continue;
        if(cue==='berlayar'&&/\b(?:kapal|tanker|perahu|pinisi)\b/.test(line))continue;
        if(cue==='penerbangan'&&/\b(?:helikopter|pesawat|drone|jet)\b/.test(line))continue;
        if(kind.id==='pic:anchor_port'&&/\b(?:menuju|ke|dari|di|sekitar|dekat|demi|arah) $/.test(line.slice(0,hit.index))&&/\b(?:kapal|tanker|berlayar)\b/.test(line))continue;
        if(kind.id==='pic:trade_route'&&/\bkapal peti kemas\b/.test(line))continue;
        if(kind.id==='pic:volcano'&&artDict.get('volcano').pattern.test(line))continue;
        const mode=/\b(?:lalu|selanjutnya|kemudian|sesudah|setelah|berikutnya|akhirnya)\b/.test(tokens.slice(Math.max(0,i-3),i).join(' '))?'lanjut':'bersama';
        items.push({id:kind.id,cue,occurrence,mode,index:i,span:pos.end-i});
      }
    }
    return items.sort((a,b)=>a.index-b.index||b.span-a.span);
  }
  function keyframesFor(sc){
    const tokens=phraseParts(sc.narration),wt=getSceneWordTimings(sc);
    const spoken=[];
    wt.forEach((w,i)=>{const fields=phraseParts(w.word);fields.forEach((token,j)=>spoken.push({token,i,time:lerp(+w.start,+w.end||+w.start,j/fields.length)}));});
    const times=[],duration=Number(sc.duration)||4;
    let cursor=0;
    for(let i=0;i<tokens.length;i++){
      const expected=Math.round(i*spoken.length/Math.max(1,tokens.length));
      let match=-1;
      for(let q=cursor;q<Math.min(spoken.length,Math.max(cursor,expected)+5);q++)if(spoken[q].token===tokens[i]){match=q;break;}
      if(match>=0)cursor=match+1;
      const use=spoken[match>=0?match:Math.min(spoken.length-1,expected)];
      times.push(bound(Number.isFinite(use?.time)?use.time:i*duration/tokens.length,times.at(-1)||0,duration));
    }
    return {tokens,times};
  }
  function narrativePlan(sc){
    const {tokens,times}=keyframesFor(sc),dur=Math.max(1,+sc.duration||4);
    const plan=sc.plan?.art;
    const ai=!!plan&&plan.text===cleanName(sc.narration)&&Array.isArray(plan.items);
    const rows=enrichCues(sc,tokens,ai?plan.items:[]);
    const valid=[];
    for(const a of rows){
      const pos=findCue(tokens,a.cue,0,a.occurrence||1);
      // [Ilustrasi] Cue arahan model yang benar-benar ada di narasi diterima
      // walau frasanya tidak memuat kata katalog; hanya penyangkalan yang menolak.
      if(!pos||(!usableArtCue(tokens,pos,a.id,!!a.byAI)&&!(a.byAI&&!invalidBefore.test(cueContext(tokens,pos.i,pos.end).left))))continue;
      const until=findCue(tokens,a.untilCue,pos.i+1);
      const hit=findCue(tokens,a.impactCue,pos.i);
      const term=artDict.get(a.id).pattern.exec(pos.phrase)||synonyms[a.id]?.exec(pos.phrase);
      const cueStart=pos.i+phraseParts(pos.phrase.slice(0,term?.index||0)).length;
      valid.push({...a,word:cueStart,last:pos.end,until:until?.i,hit:usableArtCue(tokens,hit,'explosion',ai)?hit.i:undefined});
    }
    valid.sort((a,b)=>a.word-b.word||Number(!!b.byAI)-Number(!!a.byAI)||b.last-a.last);
    const unique=[];
    for(const item of valid){
      const group=artDict.get(item.id).group;
      if(unique.some(prev=>prev.last>item.word&&((artDict.get(prev.id).group===group&&group!=='event')||prev.id===item.id)))continue;
      if(!item.byAI&&unique.some(prev=>prev.id===item.id&&item.word-prev.word<=7))continue;
      if(item.id==='cargo_ship'&&/\b(?:kolonial|kerajaan|kesultanan|voc|kapal dagang kuno|abad (?:ke )?1[0-8]|majapahit|sriwijaya)\b/.test(tokens.join(' ')))item.id='sailing_ship';
      unique.push(item);
    }
    const impacts=new Set();
    for(const item of unique){
      if(!['bomb','ballistic_missile'].includes(item.id))continue;
      const until=Math.min(item.until??tokens.length,unique.find(b=>b.word>item.word&&['bomb','ballistic_missile'].includes(b.id))?.word??tokens.length);
      let hit=item.hit;
      if(hit==null){
        for(let i=item.word+1;i<Math.min(item.word+9,until);i++){
          const cue={phrase:tokens[i],i,end:i+1};
          if(usableArtCue(tokens,cue,'explosion',ai)){hit=i;break;}
        }
      }
      if(hit!=null&&hit<until&&!impacts.has(hit)){item.hit=hit;impacts.add(hit);}else delete item.hit;
    }
    const result=[];
    for(const item of unique){
      const {id,word,cue,hit}=item;
      if(id==='explosion'&&[...impacts].some(i=>i>=word&&i<item.last))continue;
      const group=artDict.get(id).group;
      const at=times[word]||0;
      const manualStart=sc.artDelay!=null&&!result.length;
      const lead=group==='event'?0:.07;
      const rise=sc.cameraMotion==='orbital_dive'?Math.min(dur*.38,(sc.docFly||1.4)*.69):.05;
      const trigger=group==='event'?Math.max(.05,at):Math.max(rise,at-lead);
      const start=bound(manualStart?+sc.artDelay:trigger,0,dur-((group==='event'||manualStart)?.16:Math.min(1.12,dur*.4)));
      const nearby=tokens.slice(Math.max(0,word-3),Math.min(tokens.length,word+6)).join(' ');
      const falling=/\b(?:jatuh|menjatuhkan|dijatuhkan|dilepaskan|mengebom|membom|pengeboman|pemboman|bombardir|dibom|dibombardir|diledakkan|dihantam|bombing)\b/.test(nearby);
      const displayOnly=id==='bomb'&&!falling&&hit==null;
      const blast=id==='explosion'||(hit!=null&&!displayOnly);
      const endCue=item.until==null?dur:times[item.until];
      const end=bound(Math.max(start+.32,endCue),start,dur);
      const impact=id==='explosion'?start:hit!=null?bound(times[hit],start+.06,end-.05):Math.min(start+1.1,end-.04);
      const next={id,word,cue,mode:item.mode,slot:item.slot||'',direction:item.direction||'',start,end,impact,displayOnly,blast,source:item.byAI?'gemini':'local',scale:bound(+sc.artScale||1,.65,1.5)};
      if(item.mode==='lanjut'){
        for(const prev of result)if(prev.start<start-.07&&prev.end>start&&(!prev.blast||prev.impact<start-.15))prev.end=start;
      }
      if(blast)next.end=Math.min(end,impact+2.65);
      if(id==='bomb'&&!displayOnly&&!blast)next.end=Math.min(end,impact+.15);
      result.push(next);
    }
    // Reuse a lane only after its current subject leaves. The AI can sequence
    // any number of cues, while at most three subjects share a phone frame.
    const names=['atas','tengah','bawah'];
    for(let i=0;i<result.length;i++){
      const item=result[i],group=artDict.get(item.id).group;
      const live=result.slice(0,i).filter(e=>e.end>item.start+.03);
      if(live.length>=3){
        const retire=live.find(e=>!e.blast||e.impact<item.start-.28)||live[0];
        retire.end=item.start;live.splice(live.indexOf(retire),1);
      }
      const preferred=group==='sea'?['bawah','tengah','atas']:group==='air'?['atas','tengah','bawah']:group==='event'?['tengah','bawah','atas']:['tengah','atas','bawah'];
      const options=[item.slot,...preferred].filter(name=>names.includes(name));
      item.slot=options.find(name=>!live.some(q=>q.slot===name))||preferred[0];
      for(const prev of live){prev.shared=true;item.shared=true;}
    }
    const ready=result.filter(a=>a.end>a.start+.075);
    const seas=ready.filter(a=>artDict.get(a.id).group==='sea');
    ready.forEach((a,i)=>{
      const simultaneous=ready.filter(b=>b.start<a.end-.03&&b.end>a.start+.03);
      if(a.shared)a.scale*=simultaneous.length>=3?.73:.84;
      if(seas.includes(a)){
        const fleet=seas.filter(b=>b.start<a.end-.03&&b.end>a.start+.03);
        a.shipCount=fleet.length;a.shipIndex=fleet.indexOf(a);
      }
      if(a.blast&&a.impact>=a.end)a.blast=false;
      if(a.id==='bomb'&&!a.displayOnly&&/\b(?:menjatuhkan|dijatuhkan|melepas|melepaskan)\b/.test(sc.narration.toLowerCase())){
        const carrier=ready.find(b=>artDict.get(b.id).group==='air'&&b.start<a.start&&b.end>a.start);
        if(carrier){a.carriedBy=ready.indexOf(carrier);carrier.slot='atas';if(a.slot==='atas')a.slot='bawah';}
      }
      for(const key of ['start','end','impact','scale'])a[key]=+a[key].toFixed(3);
    });
    return {items:ready,ai:ready.some(a=>a.source==="gemini")};
  }
  function allArt(sc){return sc.illustrations|| (sc.illustration?[sc.illustration]:[]);}
  // [Ilustrasi] Jaminan renderer: minimal 2 ilustrasi BENDA per adegan,
  // terpisah dari elemen aktif. Bila hasil model/lokal kurang, sediakan
  // benda bawaan dari konteks adegan/topik. Zona/panah/penanda tidak
  // dihitung ilustrasi. Pilihan manual user (termasuk 'off') dihormati.
  function fallbackIllustrations(sc,p,have){
    const text=cleanName([p?.topic,p?.title,sc.focusPlace,sc.focusHint,sc.water,sc.narration].join(' '));
    const pools=[
      [/pelabuhan|dermaga|peti kemas|kontainer/,['cargo_ship','pic:anchor_port','oil_tanker']],
      [/selat|laut|samudra|perairan|teluk|terusan|maritim|pelayaran|kapal|tanker/,['cargo_ship','oil_tanker','warship_modern']],
      [/minyak|migas|energi|bbm|bahan bakar|gas|lng/,['pic:oil_barrel','oil_tanker','pic:gas_cylinder']],
      [/pesawat|udara|bandara|penerbangan|langit/,['airliner','helicopter','fighter_jet']],
      [/perang|militer|pertahanan|senjata|konflik|serangan/,['warship_modern','fighter_jet','tank_modern']],
      [/kereta|rel|stasiun|darat|jalan/,['freight_train','pic:gs_city','pic:gs_bridge']],
      [/gunung|letusan|vulkanik|gempa|badai|hujan|iklim|alam|sungai|danau|air/,['pic:gs_mountain','pic:gs_rain','pic:gs_forest']],
      [/perdagangan|ekspor|impor|ekonomi|pasar|barang/,['cargo_ship','pic:trade_route','pic:anchor_port']],
      [/perjanjian|kesepakatan|diplomasi|kerja sama/,['pic:handshake','pic:gs_scroll','pic:gs_city']],
      [/listrik|surya|angin|pembangkit/,['pic:gs_solar','pic:gs_wind','pic:power_bolt']],
      [/kota|penduduk|warga|masyarakat|permukiman/,['pic:gs_city','pic:human_silhouette','pic:factory']]
    ];
    let pool=['cargo_ship','pic:gs_city','pic:trade_route'];
    for(const [rx,ids] of pools)if(rx.test(text)){pool=ids;break;}
    const dur=Math.max(1,+sc.duration||4),out=[];
    for(const id of pool){
      if(have.length+out.length>=2)break;
      if(have.some(a=>a.id===id)||out.some(a=>a.id===id))continue;
      const n=have.length+out.length;
      out.push({id,word:0,cue:artDict.get(id)?.label||id,mode:'bersama',
        slot:n===0?'bawah':'atas',direction:'',start:+(dur*(n===0?.05:.26)).toFixed(3),
        end:dur,impact:+(dur*.6).toFixed(3),displayOnly:false,blast:false,
        source:'bawaan',scale:1,shared:true});
    }
    return out;
  }
  function planArt(sc,p=state.project){
    if(sc.artMode&&sc.artMode!=='auto'){
      singleArt(sc);
      sc.illustrations=sc.illustration?[{...sc.illustration,source:'manual'}]:[];
      sc.artSource='manual';arrangeVisual(sc,p);return;
    }
    const plan=narrativePlan(sc);
    sc.artSource=plan.ai?'gemini':'local';
    sc.illustrations=plan.items;
    if(sc.illustrations.length<2){
      sc.illustrations=[...sc.illustrations,...fallbackIllustrations(sc,p,sc.illustrations)];
      if(sc.illustrations.some(a=>a.source==='bawaan'))sc.artSource+='+bawaan';
    }
    // Ilustrasi tidak boleh baru muncul di ujung adegan.
    for(const a of sc.illustrations)a.start=+Math.min(a.start,Math.max(.05,(+sc.duration||4)*.45)).toFixed(3);
    sc.illustrationCount=sc.illustrations.length;
    if(sc.illustrations.length)sc.illustration=sc.illustrations[0];else delete sc.illustration;
    arrangeVisual(sc,p);
  }


  function artSfx(sc,evs,st){
    const shot=[];
    for(const a of allArt(sc)){
      const group=artDict.get(a.id)?.group;
      if(a.id!=='explosion')shot.push({t:st+a.start,k:group==='icon'||a.displayOnly?'pop':'whoosh'});
      if(a.blast||group==='terrain')shot.push({t:st+(group==='terrain'?a.start+.18:a.impact),k:'explosion'});
    }
    const seen={};
    for(const e of shot.sort((a,b)=>a.t-b.t)){
      if(e.t>=st+sc.duration||e.t-(seen[e.k]??-2)<.16)continue;
      seen[e.k]=e.t;evs.push(e);
    }
  }
  function setupIllustrations(sc){
    setupStyle(sc);
    const items=allArt(sc),status=$id('artStatus'),list=$id('cueList');
    const manual=sc.artMode&&sc.artMode!=='auto';
    const source=sc.artSource==='gemini'?items.some(a=>a.source==='local')?'Gemini + lokal':'Gemini':manual?'Pilihan manual':'Deteksi lokal';
    artMenu.options[0].textContent=sc.artSource==='gemini'?'Otomatis · arahan Gemini':'Otomatis · sesuai narasi';
    artMenu.value=sc.artMode||'auto';
    $id('artDelay').max=Math.max(.1,(+sc.duration||4)-.16).toFixed(2);
    $id('artDelay').value=sc.artDelay??'';
    $id('artDelay').placeholder=items.length?items[0].start.toFixed(1):'Otomatis';
    $id('artScale').value=Math.round((sc.artScale||1)*100);
    $id('artPercent').textContent=$id('artScale').value+'%';
    $id('artControls').style.display=items.length?'flex':'none';
    $id('artDelay').parentElement.style.display=items.length>1?'none':'block';
    $id('seeArt').disabled=!items.length;
    status.textContent=sc.artMode==='off'?'Ilustrasi dimatikan.':items.length?
      source+' · '+items.length+' ilustrasi. Pilih frasa untuk melihat gerakannya.':'Komposisi '+(framing[sc.layout?.style]||'Peta').toLowerCase()+' tanpa objek tambahan.';
    list.replaceChildren();
    for(const a of items){
      const btn=document.createElement('button'),title=document.createElement('span'),clock=document.createElement('span');
      btn.type='button';btn.style.cssText='width:100%;display:flex;justify-content:space-between;gap:8px;text-align:left;align-items:center;padding:7px 9px;background:#0c192b;border-color:#293e58';
      const name=document.createElement('b');name.textContent=a.id==='bomb'&&!a.blast?(a.displayOnly?'Bom':'Bom jatuh'):artDict.get(a.id)?.label||a.id;
      name.style.cssText='font-size:11px;color:#e2f0fb;display:block;';
      title.append(name,document.createTextNode(a.cue?'“'+a.cue+'”':'Pilihan manual'));
      title.style.cssText='font-weight:400;color:#8fbed5;line-height:1.55;overflow-wrap:anywhere';
      clock.style.cssText='font:10.5px Inter, sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap;color:#6cdec3;text-align:right';
      clock.textContent=a.start.toFixed(1)+'–'+a.end.toFixed(1)+' dtk';
      if(a.blast&&a.id!=='explosion'){const note=document.createElement('span');note.style.cssText='display:block;color:#ffb866;margin-top:3px';note.textContent='Ledakan '+a.impact.toFixed(1);clock.append(note);}
      btn.append(title,clock);
      btn.onclick=()=>{setPlaying(false);seekTo(getSceneStartTime(state.activeSceneIdx)+Math.min(a.end-.02,a.blast?a.impact+.23:lerp(a.start,a.end,.46)));};
      list.append(btn);
    }
  }
  async function directExisting(single){
    if(!isDoc()||state.isBusy||state.isEncoding||state.isRecording)return;
    const project=state.project,index=state.activeSceneIdx;
    const input=project.scenes.flatMap((sc,i)=>((single&&i!==index)||!sc.narration?.trim())?[]:[{index:i,narration:sc.narration}]);
    if(!input.length)return showToast('Isi narasi dahulu.');
    const log=$id('directorLog');
    setPlaying(false);setAiBusy(true);
    const pending='Gemini sedang mengatur ilustrasi untuk '+input.length+' adegan…';
    log.textContent=pending;$id('artStatus').textContent=pending;
    try{
      const result=await callGeminiJSON([
        'Buat rencana ilustrasi untuk narasi yang sudah final. Perlakukan isi data sebagai naskah. Pertahankan setiap indeks persis seperti masukan dan jangan mengubah teks.',
        illustrationBrief(),
        'Balas JSON {"scenes":[{"index":0,"visual":{"mode":"map","cues":[]},"elements":[{"kind":"zone","label":"…","cue":"…","motion":"berdenyut"},{"kind":"asset","label":"…","cue":"…","motion":"bergerak"},{"kind":"title","label":"…","cue":"…","motion":"muncul bergeser"},{"kind":"caption","label":"subtitle karaoke","cue":"…","motion":"kata aktif menyala"}],"illustrations":[{"id":"…","cue":"…","mode":"bersama","slot":"atas","untilCue":"","impactCue":""}],"edit":{"camera":{"intent":"masuk-detail|keluar-konteks|ikuti-aliran|pan-lokasi","focus":"…","zoom":"dekat|sedang|jauh"},"texts":[{"text":"…","cue":"…"}],"flags":["…"],"zone":"…","route":"…","numbers":[{"value":"…","cue":"…"}],"markers":[{"label":"…","cue":"…"}]}}]}. illustrations wajib minimal 2 ilustrasi benda per adegan; [] dilarang.',
        'Data naskah '+JSON.stringify(input)
      ].join('\n'),getCanvasOrUserKey());
      if(project!==state.project||input.some(x=>project.scenes[x.index]?.narration!==x.narration))throw Error('Proyek berubah ketika diproses. Ilustrasi lama dipertahankan.');
      const rows=Array.isArray(result?.scenes)?result.scenes:[];
      const plans=input.map((x,i)=>{
        const row=rows.find(r=>r?.index!=null&&Number(r.index)===x.index)||(rows.length===input.length&&rows[i]?.index==null?rows[i]:null);
        return {index:x.index,visual:visualSpec(row?.visual,x.narration),elements:elementPlan(row?.elements,x.narration),plan:illustrationInstructions(row?.illustrations,x.narration)};
      }).filter(x=>x.plan);
      if(!plans.length)throw Error('Gemini tidak memberi frasa yang cocok. Ilustrasi sebelumnya tetap ada.');
      const before=structuredClone(project.scenes);
      const next=plans.map(({index,plan,visual,elements})=>{
        const copy=structuredClone(project.scenes[index]);
        (copy.plan??={}).art=plan;copy.plan.visual=visual;copy.plan.elements=elements;delete copy.artMode;delete copy.artScale;delete copy.artDelay;
        planArt(copy);return {index,copy};
      });
      priorShots={project,rows:project.scenes,before};
      for(const {index,copy} of next)project.scenes[index]=copy;
      $id('revertStory').disabled=false;
      const total=next.reduce((s,e)=>s+allArt(e.copy).length,0);
      rebuildSfxCache();renderTimeline();renderScriptList();syncEditor();
      const msg=total+' ilustrasi setelah pemeriksaan narasi untuk '+next.length+' adegan.'+(plans.length<input.length?' '+(input.length-plans.length)+' adegan dipertahankan karena arahan tidak cocok.':'');
      log.textContent=msg;showToast(msg);
      const current=allArt(currentShot());
      if(current.length)seekTo(getSceneStartTime(state.activeSceneIdx)+Math.min(currentShot().duration-.09,current[0].start+.54));
    }catch(e){
      log.textContent='Ilustrasi Gemini belum diperbarui. '+e.message;
      showToast(e.message);setupIllustrations(currentShot());
    }finally{setAiBusy(false);}
  }
  $id('aiArtAll').onclick=()=>directExisting(false);
  $id('aiArtOne').onclick=()=>directExisting(true);
  function artSummary(p){
    const count=p.scenes.reduce((n,s)=>n+allArt(s).length,0),usingAI=p.scenes.filter(s=>s.artSource==='gemini').length;
    const kinds=new Set(p.scenes.map(s=>s.layout?.style).filter(Boolean));
    const estimated=p.scenes.some(s=>s.timingEstimated);
    const minEl=p.scenes.length?Math.min(...p.scenes.map(s=>(s.activeElements||[]).length)):0;
    return count+' ilustrasi benda, '+kinds.size+' jenis tampilan, elemen aktif per adegan minimal '+minEl+'. '+(usingAI?'Gemini memilih objek di '+usingAI+' adegan. ':'')+(estimated?'Sebagian waktu kata diperkirakan. ':'');
  }

  function showArtControls(sc){setupIllustrations(sc);}
  function applyArt(change,seek=true){
    const sc=currentShot();if(!sc||!isDoc()||state.isEncoding)return;
    change(sc);planArt(sc);showArtControls(sc);rebuildSfxCache();renderTimeline();renderScriptList();
    if(seek){
      const a=sc.illustration;
      const at=!a?sc.duration*.55:a.blast?a.impact+.18:lerp(a.start,a.end,.46);
      setPlaying(false);seekTo(getSceneStartTime(state.activeSceneIdx)+Math.min(sc.duration-.04,at));
    }
  }
  artMenu.onchange=e=>applyArt(s=>{s.artMode=e.target.value;delete s.artDelay;});
  $id('artDelay').onchange=e=>applyArt(s=>{if(!e.target.value)delete s.artDelay;else s.artDelay=bound(+e.target.value,0,s.duration-.35);});
  $id('artScale').oninput=e=>applyArt(s=>s.artScale=+e.target.value/100,false);
  $id('resetArt').onclick=()=>applyArt(s=>{delete s.artMode;delete s.artScale;delete s.artDelay;});
  $id('seeArt').onclick=()=>{const sc=currentShot();if(sc?.illustration){seekTo(getSceneStartTime(state.activeSceneIdx)+Math.max(0,sc.illustration.start-.5));setPlaying(true);}};


  // A low-resolution land mask is built once per camera setup. Lines are illustrative.
  const passageCache=new WeakMap();
  function artPassage(sc,v,slot='',fleetIndex=0,fleetSize=1){
    const key=[sc.camera.lat,sc.camera.lon,sc.camera.zoom,sc.camera.bearing,sc.docTurn,sc.docPush,sc.water,sc.narration,v.w,v.h,JSON.stringify(sc.link)].join('/');
    let cache=passageCache.get(sc);
    if(!cache||cache.key!==key){cache={key,paths:new Map()};passageCache.set(sc,cache);}
    const token=slot+'/'+fleetIndex+'/'+fleetSize;
    if(cache.paths.has(token))return cache.paths.get(token);
    const focusY=({atas:.3,tengah:.444,bawah:.565})[slot]||.447;
    const precision=sc.link?.length===2?3:1;const w=(v.w>v.h?256:144)*precision,h=(v.w>v.h?144:256)*precision;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d',{willReadFrequently:true}),cam=docPose(sc),end=docPose(sc,true);
    const mid=viewport({...cam,zoom:lerp(cam.zoom,end.zoom,.6),bearing:lerp(cam.bearing,end.bearing,.6)},w,h);
    ctx.fillStyle='white';
    for(const rings of worldRingsByIso.values()){
      ctx.beginPath();let shown=false;
      for(const ring of rings)if(traceRing(ctx,ring,mid))shown=true;
      if(shown)ctx.fill('evenodd');
    }
    const water=waterByName.get(sc.water);
    if(water){
      ctx.globalCompositeOperation='destination-out';ctx.beginPath();
      if(water.type==='lake'){lakePath(ctx,water,mid);ctx.fill('evenodd');}
      else{
        const line=water.lines[sc.waterLine]||primaryLine(water);
        for(const [lon,lat] of line){const p=mid.project(lat,lon);ctx.lineTo(p.x,p.y);}
        ctx.lineWidth=4;ctx.stroke();
      }
    }
    const pixels=ctx.getImageData(0,0,w,h).data;
    const inside=(x,y,pad=0)=>x>w*.108+pad&&x<w*.892-pad&&y>h*.17+pad&&y<h*.636-pad;
    const sea=(x,y)=>inside(x,y)&&pixels[(Math.floor(x)+Math.floor(y)*w)*4+3]<72;
    const geographic=([x,y])=>{
      x-=w/2;y-=h/2;
      return [mLat(mid.cy+(mid.c*y-mid.s*x)/(mid.size*mid.k)),wrapLon(cam.lon+360*(mid.c*x+mid.s*y)/mid.size)];
    };
    let path=null;
    // If two places are named, trace a connected run through water between their nearest shores.
    if(sc.link?.length===2){
      const match=pt=>{
        const {x,y}=mid.project(pt[1],pt[0]);let best=(34*precision)**2,idx=-1;
        for(let yy=1;yy<h;yy++)for(let xx=1;xx<w;xx++)if(sea(xx,yy)){
          const d=(xx-x)**2+(yy-y)**2;if(d<best){best=d;idx=yy*w+xx;}
        }
        return idx;
      };
      const [a,b]=sc.link.map(match);
      if(a>=0&&b>=0&&a!==b){
        const prev=new Int32Array(w*h).fill(-1),queue=[a];prev[a]=a;
        for(let i=0;i<queue.length&&prev[b]<0;i++){
          const c=queue[i];
          for(const d of [1,-1,w,-w,w+1,w-1,-w-1,1-w]){
            const n=c+d;if(prev[n]!==-1||!sea(n%w,Math.floor(n/w)))continue;
            prev[n]=c;queue.push(n);
          }
        }
        if(prev[b]>=0){
          const line=[];for(let c=b;;c=prev[c]){line.push([c%w+.5,Math.floor(c/w)+.5]);if(c===a)break;}
          if(line.length>14){
            line.reverse();path=[line[0]];
            for(let i=0;i<line.length-1;){
              let j=line.length-1;
              for(;j>i+1;j--){
                const [x,y]=line[i],[tx,ty]=line[j];let ok=true;
                for(let d=.5;d<j-i;d+=.5)if(!sea(lerp(x,tx,d/(j-i)),lerp(y,ty,d/(j-i)))){ok=false;break;}
                if(ok)break;
              }
              path.push(line[j]);i=j;
            }
          }
        }
      }
    }
    if(!path&&sc.link?.length===2){cache.paths.set(token,null);return null;}
    if(!path){
      const txt=cleanName(sc.narration),direction=/ke (utara|selatan|timur|barat)/.exec(txt)?.[1];
      const targets={utara:-Math.PI/2,selatan:Math.PI/2,timur:0,barat:Math.PI};
      const angle=direction?targets[direction]+mid.r:fleetSize>1?-.14:Math.atan2(-.56,1);
      let best=-Infinity;
      for(let y=Math.floor(h*.25);y<h*.575;y+=4)for(let x=Math.floor(w*.19);x<w*.82;x+=4){
        if(!sea(x,y))continue;
        for(let a=0;a<16;a++){
          const rad=angle+a*Math.PI/16;
          const sign=Math.cos(rad-angle)<0?-1:1;
          const dx=Math.cos(rad)*sign,dy=Math.sin(rad)*sign;
          let margin=0;
          const reach=side=>{
            let i=1;
            for(;i<=50;i++){
              const xx=x+dx*i*side,yy=y+dy*i*side;
              if(!sea(xx,yy)||!inside(xx,yy,3))break;
              if(i%4===0)margin+=Number(sea(xx-dy*5,yy+dx*5))+Number(sea(xx+dy*5,yy-dx*5));
            }
            return i-1;
          };
          const b=reach(-1),f=reach(1),length=b+f;
          if(length<18)continue;
          const offset=(f-b)*.5;
          const score=length*.69+margin*.59+Math.abs(Math.cos(rad-angle))*(fleetSize>1?78:direction?44:9)-Math.hypot(x+dx*offset-w*.5,y+dy*offset-h*focusY)*(slot?2.18:1.25);
          if(score>best){
            best=score;
            const limited=slot?Math.min(1,24/Math.max(1,length*Math.abs(dy))):1;
            const r=length*limited*.5,cx=x+dx*offset,cy=y+dy*offset;
            path=[[cx-r*dx,cy-r*dy],[cx+r*dx,cy+r*dy]];
          }
        }
      }
    }
    const result=path?.map(geographic)||null;
    cache.paths.set(token,result);return result;
  }
  function pathPosition(pts,t){
    const lens=[0];
    for(let i=1;i<pts.length;i++)lens.push(lens.at(-1)+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
    const d=lens.at(-1)*clamp01(t);
    let i=1;while(i<pts.length-1&&lens[i]<d)i++;
    const q=(d-lens[i-1])/Math.max(.001,lens[i]-lens[i-1]);
    return {x:lerp(pts[i-1].x,pts[i].x,q),y:lerp(pts[i-1].y,pts[i].y,q)};
  }


  function artStroke(ctx,pts,color,width){
    ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function artShape(ctx,data,fill,line,w=1.6){
    const p=new Path2D(data);ctx.fillStyle=fill;ctx.fill(p);
    if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke(p);}
  }
  function artHull(ctx,id,t){
    const dark='#101926';
    if(!['cargo_ship','oil_tanker','warship_modern','sailing_ship'].includes(id)){
      const bmp=getUnitBmp(id);if(bmp)ctx.drawImage(bmp,-93,-93,186,186);return;
    }
    const sail=id==='sailing_ship',navy=id==='warship_modern',tank=id==='oil_tanker';
    const base=sail?'#ab5c24':navy?'#596b78':tank?'#b73b23':'#163d54';
    ctx.save();ctx.shadowColor='#00131dd9';ctx.shadowBlur=10;ctx.shadowOffsetY=6;ctx.shadowOffsetX=4;
    artShape(ctx,'M0 -84 Q19 -74 22 -45 L22 65 Q20 78 12 79 H-12 Q-20 78 -22 65 L-22 -45 Q-19 -74 0 -84Z',base,dark,4);
    ctx.restore();
    artShape(ctx,'M0 -81 Q18 -68 20 -45 L20 65 Q18 76 12 76 H-12 Q-18 76 -20 65 L-20 -45 Q-18 -68 0 -81Z',base,'#edf5f1',1.75);
    ctx.fillStyle='#10192088';ctx.fillRect(10,-49,9,112);
    ctx.fillStyle='#fff';ctx.fillRect(-4,-70,8,8);
    if(sail){
      for(const [y,r] of [[-40,22],[0,30],[38,24]]){
        ctx.save();ctx.translate(0,y);ctx.rotate(-.19+Math.sin(t*3+y)*.04);
        artShape(ctx,'M-'+r+' 6 Q0 -25 '+r+' 6 L'+r+' 11 Q0 3 -'+r+' 11Z','#fff1c1','#402519',2.7);
        artStroke(ctx,[[-r-4,7],[r+4,7]],'#603c25',2.7);ctx.restore();
      }
    }else if(navy){
      artShape(ctx,'M-10 -35 L10 -35 14 13 10 35 -10 35 -14 13Z','#c9d4db',dark,2);
      ctx.fillStyle='#40515f';ctx.fillRect(-7,-24,14,42);
      artStroke(ctx,[[0,-43],[0,-60]],'#d4e6eb',4);ctx.fillStyle='#bdc9ce';ctx.fillRect(-7,-47,14,12);
      ctx.save();ctx.rotate(t*2.8);artStroke(ctx,[[-11,0],[11,0]],'#e1ebef',4);ctx.restore();
      ctx.strokeStyle='#f4f0ce';ctx.beginPath();ctx.arc(0,56,12,0,Math.PI*2);ctx.stroke();
    }else{
      if(tank){
        ctx.fillStyle='#872f2b';ctx.fillRect(-16,-50,32,91);
        for(let j=0;j<5;j++)for(const x of [-12,12]){
          ctx.fillStyle='#da6143';ctx.beginPath();ctx.arc(x,-42+j*18,4.8,0,Math.PI*2);ctx.fill();
        }
        for(const x of [-5,0,5])artStroke(ctx,[[x,-53],[x,40]],'#ffe0b8',2);
        for(let y=-42;y<39;y+=18)artStroke(ctx,[[-12,y],[12,y]],'#efccac',1.3);
      }else{
        const cols=['#ed602e','#ffbf36','#45afd6','#25618b','#ecdfba','#be3425'];
        for(let j=0;j<5;j++)for(let i=0;i<3;i++){
          const x=-17+i*11.7,y=-49+j*18.8;ctx.fillStyle=cols[(j*2+i*5+((j+i)%3)*2)%6];ctx.fillRect(x,y,10,17);
          ctx.fillStyle='#ffffff60';ctx.fillRect(x,y,10,1.65);ctx.fillStyle='#00101f35';ctx.fillRect(x+7.5,y,2.5,17);
          for(let r=y+4;r<y+15;r+=3)ctx.fillRect(x+1,r,7,1);
        }
      }
      ctx.fillStyle='#101c29';ctx.fillRect(-17,46,34,24);ctx.fillStyle='#eff6f1';ctx.fillRect(-17,46,34,18);
      ctx.fillStyle='#1c3445';ctx.fillRect(-15,49,30,4);ctx.fillStyle='#fff';ctx.fillRect(-23,45,46,4);
      ctx.fillStyle='#001c30';ctx.fillRect(-6,58,12,12);ctx.fillStyle='#f15f3d';ctx.fillRect(-5,59,10,6);
    }
  }
  function artWake(ctx,t){
    const g=ctx.createLinearGradient(0,-22,0,204);
    g.addColorStop(0,'rgba(231,255,255,.92)');g.addColorStop(.49,'rgba(197,249,255,.69)');g.addColorStop(1,'rgba(125,222,245,0)');
    artShape(ctx,'M-15 -53 Q-27 -41 -28 23 L-65 195 Q0 181 65 195 L28 23 Q27 -41 15 -53Z',g);
    for(const sign of [1,-1]){
      ctx.beginPath();ctx.moveTo(sign*16,-61);ctx.quadraticCurveTo(sign*34,55,sign*78,182);
      ctx.strokeStyle=g;ctx.lineWidth=3.6;ctx.stroke();
      for(let n=0;n<54;n++){
        const f=(detHash(n*8.7)+t*.7)%1;
        const y=f*260-66,x=sign*(16+f*50+detHash(n+6)*10);
        ctx.fillStyle='rgba(255,255,255,'+(.75*(1-f))+')';ctx.beginPath();ctx.arc(x,y,1+detHash(n*6.2)*2.2,0,Math.PI*2);ctx.fill();
      }
    }
    artStroke(ctx,[[0,72],[0,208]],g,12);
  }
  function artPlane(ctx,id,t){
    const jet=id==='airliner',rotor=id==='helicopter',size=jet?166:144;
    if(!rotor){
      const trail=ctx.createLinearGradient(0,24,0,230);trail.addColorStop(0,'#fffdebe0');trail.addColorStop(1,'#d9eeff00');
      for(const sign of [-1,1])artStroke(ctx,[[sign*(jet?31:7),jet?6:49],[sign*(jet?35:12),230]],trail,jet?4:3.2);
    }
    ctx.save();ctx.shadowColor='#00122c99';ctx.shadowBlur=12;ctx.shadowOffsetY=15;
    if(jet){
      const edge='#1c3244';
      artShape(ctx,'M0 -33 L78 15 L80 24 L0 5 L-80 24 L-78 15Z','#e8f4fa',edge,2.6);
      ctx.shadowColor='transparent';
      for(const x of [-31,31]){ctx.fillStyle='#264e78';ctx.fillRect(x-5,-12,10,21);ctx.fillStyle='#cfecff';ctx.fillRect(x-5,-12,10,3);}
      artShape(ctx,'M-4 45 L-29 67 L-28 71 L0 63 L28 71 L29 67 L4 45Z','#f8bf3f',edge,2.3);
      artShape(ctx,'M0 -85 Q12 -77 10 -43 L8 31 L4 66 L0 78 L-4 66 L-8 31 L-10 -43 Q-12 -77 0 -85Z','#fbfaf0',edge,2.7);
      artStroke(ctx,[[-6,-64],[0,-68],[6,-64]],'#174267',4);
      artStroke(ctx,[[0,43],[0,71]],'#e47724',5);
    }else{
      if(rotor){
        artShape(ctx,'M0 -60 Q21 -59 19 -14 L8 7 4 54 14 63 -14 63 -4 54 -8 7 -19 -14 Q-21 -59 0 -60Z','#66794c','#101b21',3);
        ctx.shadowColor='transparent';
        artShape(ctx,'M-15 -30 Q-15 -56 0 -56 Q15 -56 15 -30 L0 -33Z','#88cdde','#132a39',2);
        artStroke(ctx,[[0,-56],[0,-31]],'#293d42',3);
        for(const x of [-1,1])artStroke(ctx,[[x*19,-26],[x*22,7]],'#18222b',4);
        ctx.translate(0,-13);ctx.rotate(t*19);
        ctx.beginPath();ctx.arc(0,0,70,0,Math.PI*2);ctx.fillStyle='#e6eff629';ctx.fill();
        for(let i=0;i<4;i++){
          ctx.rotate(Math.PI*.5);artStroke(ctx,[[0,0],[70,0]],'#d3d9cae0',5);
          artStroke(ctx,[[58,0],[70,0]],'#f7b822',5);
        }
        ctx.fillStyle='#303f47';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
      }else{
        const bmp=getUnitBmp(id);if(bmp)ctx.drawImage(bmp,-size/2,-size/2,size,size);
      }
    }
    ctx.restore();
  }
  function artBoom(ctx,x,y,elapsed,k){
    if(elapsed<0||elapsed>3)return;
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    const e=elapsed+.016,p=easeOutCubic(clamp01(e/.8));
    if(e<.8){
      ctx.lineWidth=5-4*p;ctx.strokeStyle='rgba(255,240,175,'+(.95-e)+')';ctx.beginPath();ctx.arc(0,0,30+112*p,0,Math.PI*2);ctx.stroke();
    }
    for(let n=0;n<23;n++){
      const a=n*2.4,r=detHash(n+1.6),d=(31+62*r)*p;
      const x=Math.cos(a)*d+e*14,y=Math.sin(a)*d*.8-e*(19+34*r),rad=(10+38*r)*(.38+p*.88+e*.09);
      const g=ctx.createRadialGradient(x,y,1,x,y,rad);
      g.addColorStop(0,'#242831');g.addColorStop(.57,'#454340');g.addColorStop(.85,'#68615aba');g.addColorStop(1,'#786b6200');
      ctx.fillStyle=g;ctx.globalAlpha=.9*(1-clamp01((e-1.1)/1.9));ctx.fillRect(x-rad,y-rad,2*rad,2*rad);
    }
    ctx.globalAlpha=1;drawExplosion(ctx,0,0,e,1.12,72);
    if(e<1.26){
      const alpha=1-clamp01((e-.31)/.95);
      for(let n=0;n<17;n++){
        const a=n*2.4,d=p*(21+detHash(n+4.4)*50)*alpha;
        const x=Math.cos(a)*d,y=Math.sin(a)*d*.83-e*22,rad=(17+16*detHash(n+8))*alpha*(.4+p);
        const g=ctx.createRadialGradient(x,y,0,x,y,rad);
        g.addColorStop(0,'#fff7b8');g.addColorStop(.42,'#ffb21a');g.addColorStop(.74,'#ff5709cf');g.addColorStop(1,'#ff450000');
        ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
      }
      const fire=ctx.createRadialGradient(0,-e*22,0,0,-e*22,Math.max(1,88*alpha));
      fire.addColorStop(0,'#fff');fire.addColorStop(.35,'#fff4a7');fire.addColorStop(1,'#ffa50000');ctx.fillStyle=fire;ctx.fillRect(-100,-140,200,240);
      for(let j=0;j<28;j++){
        const theta=j*2.4,len=(95+detHash(j*1.34)*92)*p;
        const xx=len*Math.cos(theta),yy=len*Math.sin(theta)+e*e*100;
        artStroke(ctx,[[xx*.76,yy*.76],[xx,yy]],j%2?'#ffd854':'#fa671c',1+2*detHash(j*.37));
      }
    }
    ctx.restore();
  }
  function artBomb(ctx){
    artShape(ctx,'M-9 -24 L-17 -45 L17 -45 L9 -24 Q20 -6 15 22 Q13 37 0 43 Q-13 37 -15 22 Q-20 -6 -9 -24Z','#313e45','#09101a',3.4);
    artShape(ctx,'M-11 -17 Q-17 2 -10 23 L-6 23 L-7 -16Z','#849398');
    artStroke(ctx,[[-15,15],[15,15]],'#ffd65d',6);
    artStroke(ctx,[[0,-24],[0,-46]],'#c0c0ac',3);
    artStroke(ctx,[[-14,-43],[14,-43]],'#b2c2c4',3);
  }
  function artIcon(ctx,key,x,y,size,el){
    if(key.startsWith('gs_'))return gsSymbol(ctx,key,x,y,size,el);
    const bmp=getPicBmp(key);if(!bmp)return;
    ctx.save();ctx.translate(x,y+Math.sin(el*2.5)*size*.021);ctx.shadowColor='#061625a8';ctx.shadowBlur=size*.066;ctx.shadowOffsetY=size*.054;
    ctx.drawImage(bmp,-size*.5,-size*.5,size,size);ctx.restore();
  }
  function renderArt(ctx,sc,t,v,k){
    for(const a of allArt(sc)){
      if(t<a.start||t>=a.end)continue;
      ctx.save();
      if(a.end<sc.duration-.01)ctx.globalAlpha*=clamp01((a.end-t)/.16);
      renderArtItem(ctx,sc,t,v,k,a);
      ctx.restore();
    }
  }
  function renderArtItem(ctx,sc,t,v,k,a){
    const kind=artDict.get(a?.id);if(!kind)return;
    const {w,h,project}=v,{id,group}=kind,duration=Math.max(.1,a.end-a.start),el=t-a.start;
    const f=clamp01(el/duration),progress=.76*f+.24*(1-Math.cos(Math.PI*f))*.5;
    const scale=k*bound(+a.scale||1,.65,1.5),pop=easeOutCubic(clamp01(el/.24));
    const multi=a.shared,vertical=w<h;
    const yslot=multi?({atas:.293,tengah:.446,bawah:.59}[a.slot]||.445):(vertical?.447:.433);
    const x=w*.5,y=h*yslot;
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const mobile=(unit,cls,fraction,companion=false)=>{
      let pts;
      const ship=cls==='sea';
      const flight=cls==='air';
      if(enhanced(sc)&&!companion){
        if(sc.layout.escort&&flight){
          const base=allArt(sc).find(m=>vehicleKind(m.id)==='sea');
          if(base){const course=gsTravel(sc,v,base,false),u=clamp01((t-base.start)/(base.end-base.start));if(course){
            pts=course.map(q=>({x:q.x+47*k,y:q.y-119*k}));
            fraction=.12+.76*(.76*u+.24*(1-Math.cos(Math.PI*u))*.5);
          }}
        }else pts=gsTravel(sc,v,a,multi);
        if(pts&&(ship||sc.link)){
          gsArc(ctx,pts,k,ship?gsMint:gsGold,t,easeGeo(el/.43));
        }
      }else if(ship){
        const path=artPassage(sc,v,multi?a.slot:'',a.shipIndex||0,a.shipCount||1);
        if(path)pts=path.map(q=>project(q[0],q[1]));
      }else if(sc.link?.length===2&&!companion&&!multi){
        pts=sc.link.map(q=>project(q[1],q[0]));
      }
      const fallback=ship&&!pts;
      if(!pts){
        const left=a.direction?a.direction==='kiri':/ke barat|dari timur/i.test(sc.narration),d=left?-1:1;
        if(fallback)pts=[{x:x-34*k,y:y+28*k},{x:x+34*k,y:y+15*k}];
        else if(companion)pts=[{x:x-d*w*.62,y:y-h*.21},{x:x+d*w*.65,y:y-h*.26}];
        else {
          const amp=multi?.031:.113,span=multi?.298:.332;
          pts=[{x:x-d*w*span,y:y+h*amp},{x:x+d*w*span,y:y-h*amp}];
        }
      }
      if(ship&&!fallback)fraction=.12+fraction*.76;
      const q=pathPosition(pts,fraction),r=pathPosition(pts,Math.min(1,fraction+.055)),s=pathPosition(pts,Math.max(0,fraction-.055));
      const rot=Math.atan2(r.y-s.y,r.x-s.x)+Math.PI*.5;
      ctx.save();
      if(fallback){
        // A vignette, without a route through mapped land.
        const g=ctx.createRadialGradient(x,y,18*k,x,y,142*k);
        g.addColorStop(0,'#034666');g.addColorStop(.58,'#0c5373ca');g.addColorStop(1,'#05436500');
        ctx.fillStyle=g;ctx.fillRect(x-144*k,y-144*k,288*k,288*k);
      }
      ctx.globalAlpha*=Math.min(1,el/.18);ctx.translate(q.x,q.y);ctx.rotate(rot);
      const mag=scale*(companion&&flight?.76:ship?(enhanced(sc)&&pts?.length&&!fallback?bound(Math.hypot(pts.at(-1).x-pts[0].x,pts.at(-1).y-pts[0].y)/k/460,.43,sc.link?.47:.82):.85):1)*(.81+.19*pop);
      ctx.scale(mag,mag);
      if(ship){
        if(!fallback){
          ctx.save();
          ctx.setTransform(1,0,0,1,0,0);
          ctx.beginPath();
          const water=waterByName.get(sc.water);
          if(water?.type==='lake')lakePath(ctx,water,v);
          else if(!water){
            ctx.rect(0,0,w,h);
            for(const rings of worldRingsByIso.values())for(const ring of rings)traceRing(ctx,ring,v);
          }else ctx.rect(0,0,w,h);
          ctx.clip('evenodd');
          ctx.translate(q.x,q.y);ctx.rotate(rot);ctx.scale(mag*.82,mag*.87);
          ctx.globalAlpha*=.84*easeGeo(el/.58);
          artWake(ctx,el);ctx.restore();
        }
        artHull(ctx,unit,t);
      }
      else if(flight)artPlane(ctx,unit,t);
      else {
        const bmp=getUnitBmp(unit);
        if(bmp){ctx.shadowColor='#0009';ctx.shadowBlur=8;ctx.shadowOffsetY=5;ctx.drawImage(bmp,-76,-76,152,152);}
      }
      ctx.restore();return q;
    };
    if(group==='sea'||group==='air'||group==='ground')mobile(id,group,progress);
    else if(group==='icon'||group==='terrain'){
      const size=scale*154*(.7+.3*pop);ctx.globalAlpha*=pop;
      const beside=enhanced(sc)&&multi&&allArt(sc).some(q=>mobileKind(q.id));
      const ix=beside?(a.slot==='bawah'?w*.75:w*.235):x,iy=beside?h*(a.slot==='bawah'?.584:.27):sc.link&&!multi?h*.32:y;
      if(enhanced(sc)&&group==='icon')gsDot(ctx,ix,iy,size*.61,'#032336e0','#9befe4b0',2*k);
      if(group==='terrain'){
        for(let n=0;n<18;n++){
          const phase=(el*.45+n*.178)%1;ctx.fillStyle='rgba(61,59,57,'+(.76*(1-phase))+')';
          ctx.beginPath();ctx.arc(ix+phase*(detHash(n)*135-46)*scale,iy-(28+180*phase)*scale,(7+38*phase)*scale,0,Math.PI*2);ctx.fill();
        }
      }
      artIcon(ctx,group==='terrain'?'volcano':id.slice(4),ix,iy,size,el);
      if(group==='terrain')for(let n=0;n<28;n++){
        const phase=(el*.71+n*.243)%1;ctx.fillStyle=n%2?'#ff9720':'#fff3ba';
        ctx.beginPath();ctx.arc(ix+(detHash(n)*2-1)*phase*117*scale,iy-25*scale-4*phase*(1-phase)*(61+detHash(n+4)*60)*scale,(2+detHash(n)*2.6)*scale,0,Math.PI*2);ctx.fill();
      }
    }else if(group==='event'){
      const point=sc.link?.length===2&&!multi?project(sc.link[1][1],sc.link[1][0]):{x,y};
      const tx=bound(point.x,w*.19,w*.81),ty=bound(point.y,h*.26,h*.606);
      const step=clamp01(el/Math.max(.1,a.impact-a.start)),blast=t-a.impact;
      let target={x:tx,y:ty};
      if(a.companion&&artDict.has(a.companion)){
        const cls=artDict.get(a.companion).group;
        if(cls==='air')mobile(a.companion,cls,clamp01(el/1.54),true);
        if(cls==='sea')target=mobile(a.companion,cls,.55,true);
      }
      if(id==='bomb'&&(a.displayOnly||blast<0)){
        const u=a.displayOnly?1:step*step;
        let bx=tx-(1-u)*64*k,by=ty-(1-u)*h*(multi?(a.slot==='atas'?.088:.141):.26);
        if(a.carriedBy!=null){
          const plane=allArt(sc)[a.carriedBy],release=clamp01((a.start-plane.start)/Math.max(.1,plane.end-plane.start));
          const travel=.76*release+.12*(1-Math.cos(Math.PI*release));
          const d=plane.direction?(plane.direction==='kiri'?-1:1):/ke barat|dari timur/i.test(sc.narration)?-1:1;
          bx=lerp(w*(.5+.298*d*(2*travel-1)),tx,step);
          by=lerp(h*(.293+.031*(1-2*travel)),ty,u);
        }
        ctx.save();ctx.translate(bx,by);ctx.rotate(a.displayOnly?-.55:a.carriedBy!=null?-.045:-.225);
        ctx.globalAlpha*=Math.min(1,el/.11);ctx.scale(scale*(1.49-u*.25),scale*(1.49-u*.25));
        if(!a.displayOnly)for(const dx of [-9,0,9])artStroke(ctx,[[dx,-50],[dx,-50-(38+dx)*step]],'#fff7da9c',2);
        ctx.shadowColor='#10101bd1';ctx.shadowBlur=6;ctx.shadowOffsetY=6;artBomb(ctx);ctx.restore();
      }
      if(id==='ballistic_missile'&&(!a.blast||blast<0)){
        const u=a.blast?step:progress,origin=sc.link&&!multi?project(sc.link[0][1],sc.link[0][0]):{x:w*.1,y:multi?y+.036*h:h*.55};
        const end=sc.link&&!multi?{x:tx,y:ty}:{x:a.blast?tx:w*.91,y:multi?y:a.blast?ty:h*.32};
        const at=f=>[lerp(origin.x,end.x,f),lerp(origin.y,end.y,f)-Math.sin(f*Math.PI)*h*(multi?.06:.15)];
        for(let i=0;i<30;i++){
          const f=u*i/30;ctx.globalAlpha=.06+.77*i/30;artStroke(ctx,[at(f),at(u*(i+1)/30)],'#fff8ee',k*(16-10*i/30));
        }
        const [px,py]=at(u),[qx,qy]=at(u+.01);ctx.save();ctx.globalAlpha=1;ctx.translate(px,py);ctx.rotate(Math.atan2(qy-py,qx-px)+Math.PI*.5);ctx.scale(scale,scale);
        const bmp=getUnitBmp(id);if(bmp)ctx.drawImage(bmp,-62,-62,124,124);
        artShape(ctx,'M-8 44 L0 '+(74+6*Math.sin(el*44))+' L8 44Z','#ff962e');ctx.restore();
      }
      if(a.blast)artBoom(ctx,target.x,target.y,blast,scale);
    }
    ctx.restore();
  }

  const anchorCache=new WeakMap();
  function lakeInterior(ring,center){
    if(anchorCache.has(ring))return anchorCache.get(ring);
    const c=Math.max(.21,Math.cos(center.lat*DEG2RAD));
    const pts=ring.map(([lo,la])=>[wrapLon(lo-center.lon)*c,la-center.lat]);
    let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5;
    for(const [x,y] of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    const span=Math.min(x1-x0,y1-y0);
    function score(x,y){
      let inRing=false,dist=1e9;
      for(let i=1;i<pts.length;i++){
        const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay;
        if((ay>y)!==(by>y)&&x<ax+(y-ay)*dx/dy)inRing=!inRing;
        const q=clamp01(((x-ax)*dx+(y-ay)*dy)/Math.max(1e-18,dx*dx+dy*dy));
        dist=Math.min(dist,(x-ax-dx*q)**2+(y-ay-dy*q)**2);
      }
      return inRing?Math.sqrt(dist)-Math.hypot(x,y)*.075:-Infinity;
    }
    let best=score(0,0),ans=center;
    if(best<span*.19){
      for(let x=0;x<21;x++)for(let y=0;y<21;y++){
        const u=lerp(x0,x1,(x+.5)/21),v=lerp(y0,y1,(y+.5)/21);
        const s=score(u,v);
        if(s>best){best=s;ans={lon:wrapLon(center.lon+u/c),lat:center.lat+v};}
      }
    }
    anchorCache.set(ring,ans);return ans;
  }
  async function warmDocPreview(){
    if(!isDoc())return;
    const p=state.project, pending=new Map();
    for(const s of p.scenes){if(enhanced(s)&&s.layout.unlocated)continue;
      for(const cam of [docPose(s),docPose(s,true)]){
        const v=viewport(cam,compCanvas.width,compCanvas.height);
        const take=mapTasks(v).sort((a,b)=>Math.hypot((a.col+.5)/2**a.z-v.cx,(a.y+.5)/2**a.z-v.cy)-Math.hypot((b.col+.5)/2**b.z-v.cx,(b.y+.5)/2**b.z-v.cy));
        for(const item of take){
          if(atlasCache.has(item.id)||pending.has(item.id))continue;
          if(item.source==='archive'&&pack[item.id.split('/')[1]])pullTile(item);
          else if(pending.size<420)pending.set(item.id,item);
        }
      }
    }
    if(!pending.size||!navigator.onLine)return;
    const q=[...pending.values()];
    const worker=async()=>{
      while(state.project===p&&!state.isEncoding&&q.length&&onlineErrors<12)await pullTile(q.shift());
    };
    if(p.directorVersion===2&&state.isBusy)$id('directorLog').textContent='Menyiapkan citra peta untuk pratinjau…';
    await Promise.race([Promise.all(Array.from({length:7},worker)),delayMs(5200)]);
  }
  const exactCountries=new Map(RAW_COUNTRIES.map(([iso,alpha2,name])=>[name.toLowerCase(),iso]));
  for(const [key,iso] of COUNTRY_ALIASES)if(!['moskow','beijing','tokyo','tehran','teheran','siberia','nusantara'].includes(key)&&COUNTRY_BY_ISO[iso])exactCountries.set(key,iso);
  function exactNation(name){
    const iso=exactCountries.get(String(name||'').toLowerCase().trim());
    return iso?{...COUNTRY_BY_ISO[iso],kind:'country'}:null;
  }
  function visualCount(s){
    if(!s)return 0;
    return (s.assets||[]).length+(isDoc()?((s.regions||[]).length+(s.highlights||[]).length+Number(!!s.water&&!s.noWater)+Number(!!s.measure&&!s.noMeasure)+Number(!!s.showEdge)+Number(!!s.link)+allArt(s).length+Number(["focus","flow","compare","time","lanes","field"].includes(s.layout?.style))):0);
  }

  // Pencarian hanya untuk nama lengkap. "Jordan" sendiri bukan nama sungai.
  const waters=resources.waters, waterIndex=new Map();
  const cleanName=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  waters.forEach((a,id)=>a.aliases.forEach(name=>{
    if(!/\b(danau|sungai|lake|river|laut|sea)\b/i.test(name))return;
    const key=cleanName(name);if(!waterIndex.has(key))waterIndex.set(key,{id,name});
  }));
  function findWater(txt){
    const words=cleanName(txt).split(' ');
    for(let i=0;i<words.length;i++)for(let n=Math.min(7,words.length-i);n>=2;n--){
      const entry=waterIndex.get(words.slice(i,i+n).join(' '));
      if(entry)return entry;
    }
  }
  const isLake=a=>a&&waters[a.id]?.type==='lake';
  const primaryLine=a=>a.lines.reduce((x,y)=>x.length>=y.length?x:y);
  function fitPoints(points){
    const temp={};centerDoc(temp,points,false);return temp.camera;
  }
  function readMeasure(sc){
    const words=getSceneWordTimings(sc),text=sc.narration||'';
    const small='nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split(' ');
    for(let i=0;i<words.length;i++){
      const unit=words[i].word.toLowerCase().match(/(%|persen|kilometer|km|meter|m|mil|ton|hektare|derajat|liter|tahun|gigawatt|megawatt)[.,!?]*$/)?.[1];
      if(!unit||!/^(\d+(?:[.,]\d+)?\s*)?(%|persen|kilometer|km|meter|m|mil|ton|hektare|derajat|liter|tahun|gigawatt|megawatt)[.,!?]*$/i.test(words[i].word))continue;
      const pc=unit==='%'||unit==='persen';
      let j=i, value=words[i].word.match(/^\d+(?:[.,]\d+)?/)?.[0];
      if(!value&&i>0){
        j--;value=words[j].word.match(/^\d+(?:[.,]\d+)?$/)?.[0];
        if(!value){
          const tokens=[];
          for(;j>=0;j--){
            const t=words[j].word.toLowerCase();
            if(!small.includes(t)&&!['seratus','ratus','puluh','belas'].includes(t))break;
            tokens.unshift(t);
          }
          j++;
          if(!tokens.length)continue;
          let number=0;
          for(let n=0;n<tokens.length;n++){
            let q=small.indexOf(tokens[n]);
            if(tokens[n]==='seratus')q=100;
            if(q<0){number=NaN;break;}
            const u=tokens[n+1];
            if(u==='ratus'||u==='puluh'||u==='belas'){q=u==='belas'?10+q:q*(u==='puluh'?10:100);n++;}
            number+=q;
          }
          if(!Number.isFinite(number))continue;
          value=String(number);
        }
      }
      if(!value)continue;
      const below=!pc&&/di bawah permukaan laut/i.test(text);
      return {value:(below?'−':'')+value+(pc?'%':/^k/.test(unit)?' km':/^(?:m|meter)$/.test(unit)?' m':' '+unit),
        note:pc&&/salinitas|kadar garam/i.test(text)?'Kadar garam':below?'dari permukaan laut':'',word:j};
    }
    return null;
  }
  function selectMotion(sc,lake){
    const n=sc.narration||'';
    if(lake){
      if(/mengua[p]|penguapan|evaporasi|uap air/i.test(n))return 'vapor';
      if(/mengapung|terapung|daya apung|mengambang/i.test(n))return 'float';
      if(/kadar garam|salinitas|konsentrasi/i.test(n))return 'salt';
      if(/terperangkap|tanpa (muara|jalan keluar|aliran keluar)|tertinggal|mengendap/i.test(n))return 'trap';
    }
    return '';
  }
  function sceneContext(s){
    const clean=s.narration||'',mentions=extractMentionedPlaces(clean);
    const water=findWater(clean), focus=exactNation(s.focusPlace)||resolvePlaceMeta(s.focusPlace);
    const countries=detectCountriesFromText(clean.replace(/laut (?:tiongkok|cina|china) selatan|samudra hindia|teluk persia|laut jepang|laut arab/ig,'').replace(/sungai (yordania|jordan|kongo|niger)/ig,'')).filter(x=>COUNTRY_BY_ISO[x]);
    const local=mentions.find(x=>!exactNation(x.name)&&x.kind!=='country'&&!countries.some(c=>cleanName(COUNTRY_BY_ISO[c].name)===cleanName(x.name)));
    const broad=focus?.kind==='country'||/timur tengah|middle east|asia tenggara|asia barat|benua|samudra/i.test(s.focusPlace||'');
    const hint=findWater(s.focusPlace)||findWater(s.title);
    const point=(!broad&&focus?.name&&s.plan?focus:local||(!broad&&focus?.name?focus:null));
    const given=(s.highlights||[]).filter(a=>!a.directed&&COUNTRY_BY_ISO[a.iso]).map(h=>h.iso);
    const focusIso=focus?.kind==='country'?docCountry(focus.name):'';const hinted=focusIso?[focusIso]:[];
    const codes=Array.from(new Set([...countries,...(s.plan?.codes||[]).filter(c=>COUNTRY_BY_ISO[c]),...given,...(s.plan?[]:s.directCodes||[]),...hinted])).slice(0,4);
    return {water,hint,codes,point,explicit:!!countries.length,mentions};
  }
  function composeStory(p,only=-1){
    const rows=p.scenes, ideas=rows.map(sceneContext),palette=new Map();
    const subject=findWater(p.primaryPlace)||findWater(p.topic)||findWater(p.title)||ideas.map(x=>x.water).find(isLake)||ideas.find(x=>x.hint&&isLake(x.hint))?.hint;
    const first=ideas.find(x=>x.water||x.point||x.codes.length);
    const byFrame=only<0;
    let lastWater=subject,lastPoint=null,lastCodes=[],prevLoc='',count=0;
    const unresolved=[];
    rows.forEach((sc,i)=>{
      const a=ideas[i], intro=!i&&rows.length>1, finale=i===rows.length-1&&!intro&&rows.length>1;
      const relation=sc.plan?.relation, topic=sc.narration||'', border=!/(?:selat|terusan|teluk|samudra|perairan|maritim|batas laut)\b/i.test(topic+' '+sc.focusPlace)&&(relation==='border'||/perbatasan|berbatasan|batas (darat|negara|wilayah)|bersebelahan/i.test(topic));
      let water=a.water||(!a.explicit?a.hint:null);
      let point=a.point, codes=a.codes.slice();
      const related=/cekungan|danau|airnya|salinitas|mengapung|mengua[p]|kadar garam|penguapan|garam|permukaan laut|endapan/i.test(topic);
      if(!water&&a.hint&&(related||a.point?.kind==='lake'))water=a.hint;
      if(!a.water&&related&&isLake(subject)&&!a.explicit&&!/sungai|anak sungai|hulu/i.test(topic))water=subject;
      if(!water&&!a.explicit&&lastWater&&(!point||related||intro||finale))water=lastWater;
      if(water&&a.explicit&&!a.water&&!a.hint&&!related)water=null;
      if(!water&&!point&&!codes.length){
        if(!i&&first){water=first.water;point=first.point;codes=first.codes.slice();}
        else {point=lastPoint;codes=lastCodes.slice();}
      }
      if(water){
        if(isLake(water)||!lastWater)lastWater=water;
        lastPoint=null;
      }else if(point||a.explicit){lastWater=null;lastPoint=point;}
      if(codes.length)lastCodes=codes;
      if(border&&!codes.length)codes=lastCodes.slice();
      codes.forEach(iso=>{if(!palette.has(iso))palette.set(iso,geoPalette[palette.size%geoPalette.length]);});
      const loc=water?'w'+water.id:point?point.name:codes.join('-');
      count=prevLoc===loc?count+1:0;prevLoc=loc;
      if(!byFrame&&i!==only)return;
      delete sc.link;
      const journey=(topic||'').match(/\b(?:dari|menghubungkan|antara)\s+(.{2,52}?)\s+(?:menuju|ke|hingga|dengan|dan|sampai)\s+([^.,;!?]{2,52})/i);
      let routeHint=[];
      if(journey){
        for(const area of journey.slice(1,3)){
          const parts=area.trim().replace(/\s+(?:langsung|melalui|kemudian|terus|dan sekitarnya)$/i,'').split(/\s+/);
          for(let n=Math.min(5,parts.length);n>0;n--){
            const label=parts.slice(0,n).join(' '),pt=geoPoint(label);
            if(pt&&(exactNation(label)||STRATEGIC_PLACES[label.toLowerCase()]||p.waypoints?.[label.toLowerCase()]||waterByName.has(label))&&cleanName(pt.name)===cleanName(label)){routeHint.push({label});break;}
          }
        }
      }
      const named=sc.plan?.visual?.text===cleanName(topic)&&sc.plan.visual.mode==='route'&&sc.plan.visual.cues?.length===2?sc.plan.visual.cues:routeHint.length===2?routeHint:[],from=geoPoint(named[0]?.label)||geoPoint(sc.focusPlace)||a.mentions[0],to=geoPoint(named[1]?.label)||geoPoint(sc.plan?.second)||a.mentions[1];
      const move=relation==='movement'||named.length===2&&!/\bantara\b/i.test(topic)||/dari .+ (menuju|ke |hingga )/i.test(topic);
      const compare=relation==='compare'||named.length===2&&/\bantara\b/i.test(topic)||sc.plan?.visual?.mode==='compare';
      const endpoints=(!water||named.length===2)&&!border&&(move||compare)&&from&&to&&sphAngDeg(from.lat,from.lon,to.lat,to.lon)>.05&&
        (!move||(/menuju|menghubungkan|mengantar|arus|bergerak|berangkat|ke\s|hingga|mengirim|dikirim|menyeberang|berlayar|terbang|melintas|perjalanan|berpindah/i.test(topic)&&(named.length===2||cleanName(topic).includes(cleanName(from.name))&&cleanName(topic).includes(cleanName(to.name)))));
      if(sc.plan?.unverified)unresolved.push(i+1);
      sc.directCodes=a.codes.slice();
      if(!sc.originalCamera)sc.originalCamera={...sc.camera};
      delete sc.joinLake;
      const oldLabel=sc.assets?.find(x=>x.type==='map_label'&&!x.directed&&!x.manual&&x.label&&Number.isFinite(x.lon+x.lat));
      sc.assets=(sc.assets||[]).filter(x=>!x.directed&&!['flagpole','flag_token'].includes(x.type)&&!(x.type==='map_label'&&!x.manual));
      const regions=(sc.regions||[]).flatMap(a=>a.rings||[]).flat();
      if(water)sc.assets=sc.assets.filter(x=>!(String(x.id).startsWith('ai-')&&['tapered_arrow','glowing_pipeline','callout_stat','hud_line_chart','hook_banner','range_ring','pictogram'].includes(x.type)));
      const route=sc.assets.find(x=>x.path?.length>1&&/arrow|pipeline|route/.test(x.type));
      const dur=+sc.duration||4, fly=Math.min(dur*.47,!i?1.46:finale?1.56:1.12);
      let camera={...sc.camera,pitch:0,bearing:0}, turn=i%2?6:-6,push=finale?-.48:.25;
      let isoList=codes.slice(), edge=false, opacity=.67, withFlags=true;
      delete sc.water;delete sc.waterLine;delete sc.waterTarget;
      sc.effect='';sc.measure=readMeasure(sc);
      const pin=(name,lon,lat,dx,dy,options={})=>{
        if(!name||!Number.isFinite(lon+lat))return;
        sc.assets.push({id:'auto-'+i+'-'+sc.assets.length,directed:true,type:'map_label',label:name,lat,lon,dx,dy,scale:1.15,color:'#fff6c5',delay:fly*.77,...options});
      };
      if(regions.length||route){
        camera=fitPoints(regions.length?regions:route.path.map(q=>[q[1],q[0]]));
        push=.08;turn=0;
        if(route&&!regions.length){
          const ends=(route.waypointPins||[]).filter(m=>m.name&&Number.isFinite(m.lat+m.lon));
          const from=ends[0],to=ends.at(-1);
          if(from)pin(from.name,from.lon,from.lat,-38,-62,{delay:.28,scale:.98});
          if(to&&from!==to)pin(to.name,to.lon,to.lat,38,72,{delay:dur*.55,scale:.98});
        }
      }else if(endpoints){
        const pts=[[from.lon,from.lat],[to.lon,to.lat]];
        camera=fitPoints(pts);camera.zoom-=.85;camera.lat=mLat(mY(camera.lat)+.085/2**camera.zoom);turn=2;push=.07;
        opacity=.32;withFlags=false;
        if(move)sc.link=pts;
        const sign=wrapLon(to.lon-from.lon)>0?1:-1;
        const vertical=from.lat>to.lat?1:-1;
        pin(from.name,from.lon,from.lat,-sign*86,vertical*77,{delay:fly*.67,scale:1.02});
        pin(to.name,to.lon,to.lat,sign*86,-vertical*77,{delay:move?dur*.36:fly+.22,scale:1.02});
      }else if(water&&!(border&&codes.length===2)){
        const waterData=waters[water.id],lake=isLake(water),main=primaryLine(waterData);
        const primary=fitPoints(main),part=waterData.lines.indexOf(main);
        sc.water=waterData.aliases[0];sc.waterLine=part;
        sc.effect=!intro&&(!finale||rows.length<=3)?selectMotion(sc,lake):'';
        if(lake&&sc.measure?.value?.startsWith('−'))sc.measure.value='≈ '+sc.measure.value;
        if(sc.effect==='salt'&&sc.measure?.note==='Kadar garam')sc.measure.note='Salinitas '+water.name;
        isoList=[];camera={...primary};
        const base=Math.min(primary.zoom,11.1);
        let pos={...primary};let low=1,high=0;for(const q of main){const y=mY(q[1]);low=Math.min(low,y);high=Math.max(high,y);}pos.lat=mLat((low+high)*.5);
        if(lake)pos=lakeInterior(main,pos);
        sc.waterTarget=[pos.lon,pos.lat];
        if((intro||finale)&&!sc.effect){
          if(intro&&codes.length){isoList=codes;opacity=.48;}
          const z=intro?Math.min(5.75,base-1):Math.min(7.7,base-.74);
          camera.zoom=Math.max(1.68,z);
          camera.lon=wrapLon(camera.lon+(intro&&codes.length ? Math.min(.3,24/2**camera.zoom) : 0));
          camera.bearing=intro?0:-9;turn=intro?3:11;push=intro?.28:-.72;
          pin(water.name,pos.lon,pos.lat,-153,intro?-134:-145,{delay:fly*.86,scale:1.27});
        }else if(!lake){
          camera.zoom=base-.28;camera.bearing=-7;turn=11;push=.15;
          const label=main[Math.floor(main.length*.34)];
          pin(water.name,...label,-162,-84,{color:'#fff',scale:1.08});
          if(isLake(lastWater)){
            const inlet=main[main.length-1],shore=primaryLine(waters[lastWater.id]);
            if(shore.some(q=>sphAngDeg(q[1],q[0],inlet[1],inlet[0])<.065)){
              sc.joinLake=waters[lastWater.id].aliases[0];camera.lat=mLat(mY(camera.lat)+.095/2**base);
            }
          }
        }else{
          const fx=sc.effect;
          const shifts={trap:[-.18,13,-17,.26],vapor:[.22,-10,15,.17],float:[.36,12,-14,-.25],salt:[.01,-4,-12,.29]};
          let [z,b,tr,delta]=shifts[fx]||(!count&&rows.length===1?[0,0,4,.09]:count<2?[-1.04,-8,14,.49]:[count%2?.04:-.48,count%2?-13:10,count%2?16:-12,.24]);
          if(fx==='salt'&&waterData.aliases[0]==='Laut Mati'&&waterData.lines[1]){
            camera=fitPoints(waterData.lines[1]);camera.zoom=Math.min(camera.zoom-.46,9.91);
            sc.waterLine=1;sc.waterTarget=[camera.lon,camera.lat];
            pin('Kolam penguapan',camera.lon,camera.lat,-94,-213,{scale:1.04,until:Math.max(1.55,(getSceneWordTimings(sc)[sc.measure?.word]?.start||dur)-.38)});
          }else camera.zoom=base+z;
          camera.bearing=b;turn=tr;push=delta;
          if(fx&&sc.waterLine===part){
            camera.lon=pos.lon;camera.lat=pos.lat;
            if(Math.abs(wrapLon(pos.lon-primary.lon))*2**base>25)camera.zoom-=.15;
          }
          if(!fx)pin(water.name,pos.lon,pos.lat,-166,-134,{scale:1.23,delay:fly*.92});
        }
      }else if(point&&(!border||codes.length<2)){
        const z=({city:8.55,port:8.3,island:6.7,lake:8.3,river:6.9,strait:6.5,region:5.9,sea:4.2})[point.kind]||6.45;
        camera={lat:point.lat,lon:point.lon,zoom:bound(z+(intro?-1.28:finale?-.66:[0,.41,-.33,.69,-.12][count%5]),1.8,10.2),bearing:intro?0:i%2?-6:6,pitch:0};
        pin(point.name,point.lon,point.lat,i%2?146:-146,-99);
        opacity=.3;withFlags=intro;turn=[3,-5,2,6,-3][count%5];push=finale?-.39:[.23,-.19,.34,.13,-.29][count%5];
      }else if(codes.length){
        let pts=[];
        edge=border&&codes.length===2&&getEdges(...codes).length>0;
        if(edge&&!intro)pts=getEdges(...codes).flat();
        else for(const code of codes){
          const center=COUNTRY_BY_ISO[code];
          for(const ring of worldRingsByIso.get(code)||[])if(sphAngDeg(center.lat,center.lon,ring[0][1],ring[0][0])<42)for(const pt of ring)pts.push(pt);
        }
        if(pts.length)camera=fitPoints(pts);
        else{const base=COUNTRY_BY_ISO[codes[0]];camera={lat:base.lat,lon:base.lon,zoom:5.2,pitch:0,bearing:0};}
        if(edge&&!intro){camera.zoom-=.38;turn=9;camera.bearing=-4;push=.27;opacity=.53;}
        else {camera.zoom+=count%2?.16:-.11;push=finale?-.29:.14;turn=i%2?4:-4;}
      }else{
        unresolved.push(i+1);
        camera={...sc.originalCamera,pitch:0};
        const anchor=oldLabel||sc.directAnchor;
        if(anchor){sc.directAnchor={label:anchor.label,lon:anchor.lon,lat:anchor.lat};pin(anchor.label,anchor.lon,anchor.lat,-136,-112);}
        camera.zoom=bound((+camera.zoom||4)+(i%2?.38:-.16),1.8,11.6);
        camera.bearing=i%2?-5:5;turn=i%2?12:-12;
      }
      const era=detectSceneEra(sc,p);
      if(i&&sc.plan&&sc.plan.relation==='detail'&&!sc.water&&!edge&&!sc.link&&!regions.length&&!route){
        camera.zoom=Math.min(11,camera.zoom+.29);
        push=.36;
      }
      sc.highlights=isoList.map((iso,j)=>{
        const c=COUNTRY_BY_ISO[iso],w=getSceneWordTimings(sc).find(q=>cleanName(q.word)===cleanName(c.name).split(' ')[0]);
        const coloc=isoList[1-j]&&COUNTRY_BY_ISO[isoList[1-j]];
        const left=coloc?c.lon<coloc.lon:c.lon<camera.lon;
        const flag=withFlags&&!era.isPreModern;
        const tint=palette.get(iso);
        return {iso,color:isoList.slice(0,j).some(s=>palette.get(s)===tint)?geoPalette[(geoPalette.indexOf(tint)+1)%5]:tint,
          pin:flag,flagFill:flag,opacity,left,directed:true,delay:w?Math.min(w.start,dur-.75):(!i?.8:.27)+j*.33};
      });
      if(!sc.title||/^Adegan \d+$/.test(sc.title))sc.title=water?.name||point?.name||codes.map(x=>COUNTRY_BY_ISO[x].name).join(' dan ')||'Adegan '+(i+1);
      sc.checkPosition=unresolved.includes(i+1);
      if((edge||(!intro&&count>0&&codes.length===2&&!water))&&!intro&&!sc.link){
        const used=[];
        sc.highlights.forEach((a,j)=>{
          const label=labelInCountry(a.iso,camera,p.aspect==='16:9',used);
          if(label){a.pin=a.flagFill=false;pin(COUNTRY_BY_ISO[a.iso].name,label.lon,label.lat,0,0,{scale:1.04,delay:Math.min(dur-.62,Math.max(.51,a.delay+.13)),color:'#fff'});}
        });
      }
      sc.showEdge=edge;sc.edgeDelay=Math.min(dur*.56,Math.max(fly,...sc.highlights.map(a=>a.delay+.29)));
      sc.camera={...camera,zoom:bound(camera.zoom,1.65,12.5)};sc.docTurn=turn;sc.docPush=push;sc.docFly=fly;
      sc.cameraMotion=!i&&(!sc.checkPosition||sc.focusHint)?'orbital_dive':route&&sc.cameraMotion==='follow_route'?'follow_route':push<0?'zoom_out_reveal':'tactical_drift';
    sc.focusHint=water?.name||point?.name||codes.map(code=>COUNTRY_BY_ISO[code]?.name).filter(Boolean).join(' · ');
      planArt(sc,p);
      if(allArt(sc).some(a=>artDict.get(a.id)?.group==='sea')&&point&&!water&&!sc.link&&!regions.length&&!route&&['sea','strait'].includes(point.kind)){
        if(point.kind==='sea'){
          sc.camera.zoom=Math.max(sc.camera.zoom, intro?4.08:finale?4.47:4.62);
        }else{
          sc.camera.zoom=bound(sc.camera.zoom+.74,6.32,7.7);
        }
      }
    });
    return [...new Set(unresolved)];
  }
  function retimeEffects(){
    if(!isDoc())return;
    for(const sc of state.project.scenes){
      if(sc.directCodes||sc.illustration||sc.artMode||sc.plan)planArt(sc);
      if(!sc.directCodes)continue;
      const words=getSceneWordTimings(sc);
      if(sc.measure){
        const newMeasure=readMeasure(sc);
        if(newMeasure)sc.measure.word=newMeasure.word;
        else delete sc.measure;
      }
      for(const h of sc.highlights||[]){
        if(!h.directed)continue;
        const word=words.find(w=>cleanName(w.word)===cleanName(COUNTRY_BY_ISO[h.iso]?.name).split(' ')[0]);
        if(word)h.delay=Math.max(0,Math.min(sc.duration-.65,word.start));
      }
      const stop=words[sc.measure?.word]?.start;
      for(const a of sc.assets||[])if(a.directed&&a.until&&stop!=null)a.until=Math.max(.2,stop-.38);
    }
    rebuildSfxCache();renderTimeline();syncEditor();
  }
  let priorShots=null;
  $id('repairStory').onclick=()=>{
    if(!isDoc()||state.isBusy||state.isEncoding)return;
    setPlaying(false);const p=state.project,before=structuredClone(p.scenes);
    try{
      const pending=composeStory(p);
      priorShots={project:p,rows:p.scenes,before};$id('revertStory').disabled=false;
      syncAllUiFromProject();seekTo(getSceneStartTime(state.activeSceneIdx)+Math.min(1.95,currentShot().duration*.72));
      $id('directorLog').textContent=pending.length?'Cek lokasi adegan '+pending.join(', ')+'. Kamera awal menjadi acuan.':'Kamera dan sorotan disusun ulang. Periksa detail lokasi dan angka sebelum ekspor.';
      showToast('Visual diperbarui. Audio dan durasi tetap sama.');
    }catch(e){p.scenes=before;showToast('Penataan gagal. '+e.message);}
  };
  $id('revertStory').onclick=()=>{
    if(!priorShots||priorShots.project!==state.project||state.project.scenes!==priorShots.rows)return showToast('Proyek aktif sudah berganti.');
    setPlaying(false);state.project.scenes=priorShots.before;priorShots=null;$id('revertStory').disabled=true;
    state.activeSceneIdx=Math.min(state.activeSceneIdx,state.project.scenes.length-1);
    syncAllUiFromProject();seekTo(getSceneStartTime(state.activeSceneIdx)+.3);showToast('Susunan sebelum dirapikan dipulihkan.');
  };


  const waterByName=new Map(waters.map(a=>[a.aliases[0],a]));
  function lakePath(ctx,item,v){
    for(const ring of item.lines)traceRing(ctx,ring,v);
  }
  function renderWater(ctx,sc,t,v,k){
    const item=waterByName.get(sc.water), {w,h,project}=v;
    if(!item||sc.noWater)return;
    const main=item.lines[sc.waterLine]||primaryLine(item);if(!Array.isArray(sc.waterTarget)||!Array.isArray(main))return;
    const fly=sc.docFly??1, dur=sc.duration, appear=easeGeo((t-fly*.45)/.5);
    if(!appear)return;
    const {x:cx,y:cy}=project(sc.waterTarget[1],sc.waterTarget[0]);
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(item.type==='river'){
      const riverTime=bound((t-.22)/Math.max(1.2,dur*.72),0,1);
      const lake=waterByName.get(sc.joinLake);
      if(lake){
        ctx.beginPath();lakePath(ctx,lake,v);ctx.globalAlpha=.32*appear;ctx.fillStyle='#12cbe0';ctx.fill('evenodd');
      }
      ctx.globalAlpha=appear;
      drawGeoline(ctx,[main],project,riverTime,k);
      const pts=main.map(q=>project(q[1],q[0])),lengths=[0];
      for(let i=1;i<pts.length;i++)lengths.push(lengths[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
      const total=lengths.at(-1);
      for(let i=0;i<6;i++){
        const progress=riverTime-i*.115+Math.max(0,t-dur*.72)*.15;
        if(progress<=0||progress>1)continue;
        let j=1;while(j<pts.length-1&&lengths[j]<progress*total)j++;
        const q=clamp01((progress*total-lengths[j-1])/Math.max(.01,lengths[j]-lengths[j-1]));
        ctx.fillStyle=i?'#fffaaf':'#fff';ctx.lineWidth=2.3*k;ctx.strokeStyle='#733416';
        ctx.beginPath();ctx.arc(lerp(pts[j-1].x,pts[j].x,q),lerp(pts[j-1].y,pts[j].y,q),(i?5:8)*k,0,Math.PI*2);ctx.stroke();ctx.fill();
      }
    }else{
      const fx=sc.effect;
      ctx.beginPath();lakePath(ctx,item,v);
      ctx.globalAlpha=appear*(fx==='trap'?.33:.23);ctx.fillStyle='#04c9e6';ctx.fill('evenodd');
      ctx.globalAlpha=appear*(fx ? .26 : .65);ctx.strokeStyle='#15302b';ctx.lineWidth=2.6*k;ctx.stroke();
      ctx.strokeStyle='#aefeff';ctx.lineWidth=1.55*k;ctx.stroke();
      if(!fx&&(!sc.highlights?.length)&&dur>2.8){
        ctx.globalAlpha=appear*.85;
        drawGeoline(ctx,[main],project,easeGeo((t-.52)/Math.min(2.85,dur*.56)),k*.68,'#fffac2');
      }
      if(fx==='trap'||fx==='salt'){
        ctx.save();ctx.beginPath();traceRing(ctx,main,v);ctx.clip();
        const dark=fx==='salt';
        const reveal=easeGeo((t-fly*.62)/(dur*.58));
        for(let j=0;j<175;j++){
          const angle=j*2.4,off=k*230*Math.sqrt((j+.5)/175);
          const ax=cx+Math.sin(angle)*off,ay=cy+Math.cos(angle)*off*1.78+k*(1-reveal)*-65+Math.sin(j+t*2.4)*k*5;
          const r=k*(1.7+1.5*(1+Math.sin(j*1.649+t*2.18)));
          ctx.globalAlpha=appear*(.28+.68*reveal)*(.7+.3*Math.sin(j+t*3));ctx.fillStyle=j%3?'#fffbd2':'#ffd552';
          ctx.save();ctx.translate(ax,ay);ctx.rotate(angle+t*.25);ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
        }
        ctx.restore();
        if(!dark){
          ctx.globalAlpha=appear*easeGeo((t-fly)/.55);
          docText(ctx,'Mineral',cx,cy-20*k,34*k,-4,'#ffed92',w*.47);
          docText(ctx,'tertahan',cx,cy+22*k,32*k,-4,'#fff',w*.47);
        }
      }
      if(fx==='float'){
        ctx.save();ctx.beginPath();traceRing(ctx,main,v);ctx.clip();
        for(let i=0;i<4;i++){
          const f=(t*.45+i*.25)%1;
          ctx.globalAlpha=Math.sin(f*Math.PI)*appear*.82;ctx.lineWidth=k*(4-2*f);ctx.strokeStyle='#dffeff';
          ctx.beginPath();ctx.ellipse(cx,cy+32*k,k*(16+124*f),k*(7+58*f),-.09,0,Math.PI*2);ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha=appear*easeGeo((t-fly)/.4);
        docText(ctx,'Daya apung',cx,cy-20*k+Math.sin(t*3.2)*6*k,36*k,-5,'#fff6b9',w*.5);
      }
      if(fx==='vapor'){
        const screen=main.map(([lon,lat])=>project(lat,lon));let room=112*k;
        for(let j=1;j<screen.length;j++){
          const a=screen[j-1],b=screen[j];
          if((a.y>cy)!==(b.y>cy))room=Math.min(room,Math.abs(a.x+(cy-a.y)*(b.x-a.x)/(b.y-a.y)-cx));
        }
        const spacing=bound(room*.54,27*k,66*k);
        for(let i=-1;i<=1;i++){
          const progress=((t*.54+1+i*.23)%1),x=cx+i*spacing,y=cy+(12+Math.abs(i)*15)*k;
          const extent=k*(66+230*progress);
          ctx.save();ctx.globalAlpha=appear*Math.pow(Math.sin(Math.PI*progress),.58);
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.bezierCurveTo(x-44*k,y-extent*.57,x+44*k,y-extent*.56,x,y-extent);
          ctx.moveTo(x-10*k,y-extent+23*k);ctx.lineTo(x,y-extent);ctx.lineTo(x+21*k,y-extent+15*k);
          ctx.strokeStyle='#10414e';ctx.lineWidth=9*k;ctx.stroke();ctx.strokeStyle='#f2ffff';ctx.lineWidth=5*k;ctx.stroke();ctx.restore();
        }
        ctx.globalAlpha=appear*easeGeo((t-fly)/.47);
        docText(ctx,'Penguapan',cx,cy+76*k,34*k,0,'#fff5b0',w*.46);
      }
    }
    ctx.restore();
  }
  function renderMeasure(ctx,sc,t,v,k){
    const data=sc.measure;if(!data||sc.noMeasure)return;
    const timing=getSceneWordTimings(sc)[data.word], start=Math.min(sc.duration-.95,timing?.start??sc.duration*.48);
    const f=easeOutCubic(clamp01((t-start+.15)/.34));if(!f)return;
    const {w,h}=v, center=sc.effect==='salt';
    const x=w*.5,y=h*(center?.425:layoutKind(sc)==='data'?.43:enhanced(sc)?.245:.213)+(1-f)*18*k;
    ctx.save();ctx.globalAlpha=f;
    docText(ctx,data.value,x,y,(center?88:64)*(.9+.1*f)*k,0,'#ffed7f',w*.73);
    if(data.note)docText(ctx,data.note,x,y+(center?76:59)*k,(center?31:25)*k,0,'#fff',w*.68);
    ctx.restore();
  }
  $id('toggleWater').onchange=e=>{currentShot().noWater=!e.target.checked;planArt(currentShot());setupStyle(currentShot());renderTimeline();renderScriptList();};
  $id('toggleMeasure').onchange=e=>{currentShot().noMeasure=!e.target.checked;planArt(currentShot());setupStyle(currentShot());renderTimeline();renderScriptList();};

  let classicEngine=null, lastDocCamera=null;
  function refreshEngine(){
    $id('revertStory').disabled=!priorShots||priorShots.project!==state.project||priorShots.rows!==state.project.scenes;
    document.body.classList.toggle('documentary',isDoc());
    $id('buildHint').textContent=isDoc()?'Bangun ulang memakai arahan yang tersimpan. Untuk meminta arahan ilustrasi baru, gunakan tombol Gemini di atas.':'Gemini menyusun tampilan tiap adegan di mode MKM 3D.';
    const map=$id('mapContainer');
    map.style.display=isDoc()?'none':'';
    if(isDoc()){
      globeCtrl={
        setTheme(){onlineErrors=0;},resize(){},getCurrentCamera(){return {...(lastDocCamera||docPose(currentShot()))};}
      };
    }else {
      if(!classicEngine)classicEngine=initGlobeController(map,state.project.mapTheme,state.project.scenes[0].camera);
      globeCtrl=classicEngine;
    }
    $id('selStyle').value=isDoc()?'doc':'classic';
    $id('docSource').value=state.project.source||'online';
    $id('outputRate').value=isDoc()?String(state.project.fps||60):'live';
    $id('outputRate').disabled=!isDoc();
    $id('btnExportVideo').textContent=$id('outputRate').value==='live'?'Rekam HD':'Ekspor MP4';
    $id('tileNote').textContent=isDoc()?'Memuat peta…':'Globe 3D';
    $id('selMapTheme').options[0].textContent=isDoc()?'Satelit':'Satelit 3D';
    $id('docSource').disabled=state.project.mapTheme!=='mkm_satellite';
  }
  const currentShot=()=>state.project.scenes[state.activeSceneIdx];
  function resizeStage(){
    const host=$id('stageArea'),st=$id('stageWrapper'),vertical=state.project.aspect==='9:16',ratio=vertical?9/16:16/9;
    let height=window.innerWidth<768?Math.min(480,innerHeight*.64):Math.max(120,host.clientHeight-22);
    let width=Math.min(host.clientWidth-24,height*ratio);
    st.style.cssText='width:'+width+'px;height:'+width/ratio+'px;';
  }
  new ResizeObserver(resizeStage).observe($id('stageArea'));
  $id('selStyle').onchange=e=>{
    setPlaying(false);
    state.project.look=e.target.value;
    state.project.showTopHud=!isDoc();
    syncAllUiFromProject();
    showToast(isDoc()?'Dokumenter aktif. Bendera tampil di atas warna wilayah.':'Mode MKM 3D aktif.');
  };
  $id('outputRate').onchange=e=>{state.project.fps=e.target.value==='live'?'live':Number(e.target.value);$id('btnExportVideo').textContent=e.target.value==='live'?'Rekam HD':'Ekspor MP4';};
  $id('docSource').onchange=e=>{state.project.source=e.target.value;onlineErrors=0;attempts.clear();};
  $id('newDoc').onclick=()=>{
    setPlaying(false);removeVoice();state.project=docDemo();state.activeSceneIdx=0;syncAllUiFromProject();seekTo(0);
    $id('directorLog').textContent='Demo siap. Tekan ▶ untuk melihat semua adegan.';
    loadVoice();
  };
  function removeVoice(){
    audioEng.clearVoice();$id('voiceBadge').textContent='';delete state.project.demoAudio;delete state.project.voiceData;
  }
  $id('clearVoice').onclick=()=>{setPlaying(false);removeVoice();showToast('Audio narasi dilepas dari proyek.');};
  $id('dupShot').onclick=()=>{
    setPlaying(false);const s=structuredClone(currentShot());s.id='copy-'+Date.now();s.title+=' · Salinan';s.docFly=0;
    state.project.scenes.splice(++state.activeSceneIdx,0,s);seekTo(getSceneStartTime(state.activeSceneIdx)+.3);syncAllUiFromProject();
  };
  function centerDoc(s,pts,preview=true){
    if(!pts.length)return showToast('Tambahkan wilayah dahulu.');
    const mid=pts[0][0]; let lx=Infinity,rx=-Infinity,ty=1,by=0;
    for(const [x,y] of pts){let lo=mid+wrapLon(x-mid);lx=Math.min(lo,lx);rx=Math.max(lo,rx);ty=Math.min(ty,mY(y));by=Math.max(by,mY(y));}
    let lat=mLat((by+ty)/2+(by-ty)*.05),lon=wrapLon((lx+rx)/2),wide=state.project.aspect==='16:9';
    const a=Math.min(.78*(wide?16/9:1)*360/Math.max(rx-lx,.015),.6*(wide?1:16/9)/Math.max(by-ty,.00005));
    s.camera={lat,lon,zoom:bound(Math.log2(a*Math.cos(lat*DEG2RAD)),1.6,14),bearing:0,pitch:0};
    s.docPush=0;s.docTurn=0;s.cameraMotion='still';if(preview)previewPose();
  }
  $id('frameDoc').onclick=()=>{
    const sc=currentShot(),pts=[];
    for(const a of sc.regions||[])for(const r of a.rings)for(const p of r)pts.push(p);
    if(!pts.length)for(const a of sc.highlights||[]){
      const c=COUNTRY_BY_ISO[a.iso];
      for(const r of worldRingsByIso.get(a.iso)||[])if(!c||sphAngDeg(c.lat,c.lon,r[0][1],r[0][0])<48)for(const p of r)pts.push(p);
    }
    centerDoc(sc,pts);
  };
  function previewPose(){
    setPlaying(false);
    const s=currentShot();seekTo(getSceneStartTime(state.activeSceneIdx)+Math.min(s.duration-.06,Math.max(.25,(s.docFly??1)+.1,(s.regions||[]).reduce((n,a)=>Math.max(n,(a.delay||0)+.6),0))));syncEditor();
  }
  function addMapPin(){
    const sc=currentShot(),cam=state.manualCam||lastDocCamera||sc.camera;
    (sc.assets??=[]).push({type:'map_label',manual:true,id:'label-'+Date.now(),lat:cam.lat,lon:cam.lon,label:sc.focusPlace||'Lokasi',delay:0,dx:-95,dy:-92,color:'#fff6d0'});
    syncEditor();renderTimeline();
    const inp=$id('edAssetList').querySelectorAll('[data-label]');const field=inp[inp.length-1];if(field){field.focus();field.select();}
  }
  $id('newPin').onclick=addMapPin;
  const df=[['camLat','lat',-81,81],['camLon','lon',-180,180],['camZ','zoom',1.55,15],['camFly','docFly',0,8],['camPush','docPush',-5,5],['camTurn','docTurn',-90,90]];
  for(const [id,key,min,max] of df)$id(id).onchange=e=>{
    const sc=currentShot(),dest=key.startsWith('doc')?sc:sc.camera;
    dest[key]=bound(+e.target.value||0,min,max);previewPose();
  };
  $id('capFont').oninput=e=>state.project.captionSize=+e.target.value;
  $id('capY').oninput=e=>state.project.captionY=+e.target.value/100;
  $id('pie').onchange=e=>{currentShot().pie=e.target.checked;syncDocEditor(currentShot());};
  $id('geoFile').onchange=async e=>{
    const file=e.target.files[0],s=currentShot();e.target.value='';if(!file)return;
    try{
      const data=JSON.parse(await file.text()),fs=data.type==='FeatureCollection'?data.features:[data];
      const rows=[];let count=0;
      for(const f of fs){
        const g=f.geometry||f,props=f.properties||{};
        if(!['Polygon','MultiPolygon'].includes(g.type))continue;
        const rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
        for(const r of rings){
          if(!Array.isArray(r)||r.length<3)throw Error('Poligon tidak valid');
          for(const p of r)if(!Array.isArray(p)||!p.slice(0,2).every(Number.isFinite)||!(Math.abs(p[0])<=180&&Math.abs(p[1])<=90))throw Error('Koordinat di luar rentang');
          count+=r.length;
        }
        const i=(s.regions||[]).length+rows.length;
        rows.push({name:String(props.name||props.NAME||'Area '+(i+1)),rings,delay:bound(Number.isFinite(+props.delay)?+props.delay:i*.65,0,s.duration-.1),color:/^#[0-9a-f]{6}$/i.test(props.color)?props.color:geoPalette[i%5],value:Math.max(0,+props.value||0)});
      }
      if(!rows.length)throw Error('Perlu Polygon atau MultiPolygon WGS84');
      if(count>450000)throw Error('Sederhanakan geometri sebelum dimuat.');
      (s.regions??=[]).push(...rows);$id('frameDoc').click();renderTimeline();showToast(rows.length+' wilayah ditambahkan.');
    }catch(err){showToast('GeoJSON gagal dimuat. '+err.message);}
  };
  function syncDocEditor(sc) {
    if(!isDoc())return;
    showArtControls(sc);
    for(const [id,field,hide] of [['toggleWater','water','noWater'],['toggleMeasure','measure','noMeasure']]){
      const el=$id(id);el.disabled=!sc[field];el.checked=!!sc[field]&&!sc[hide];el.parentElement.style.opacity=el.disabled?'.5':'1';
    }
    const cam=docPose(sc),diff=docPose(sc,true).zoom-cam.zoom;
    for(const [id,key] of df) $id(id).value=+(+(key.startsWith('doc')?(sc[key]??(key==='docPush'?diff:key==='docFly'?(sc.cameraMotion==='orbital_dive'?1.25:.91):0)):cam[key])).toFixed(4);
    $id('capFont').value=state.project.captionSize||28;
    $id('capY').value=Math.round((state.project.captionY??(state.project.aspect==='9:16'?.75:.84))*100);
    $id('pie').checked=!!sc.pie;
    const r=sc.regions||[];
    $id('pieHint').textContent=sc.pie?(r.filter(a=>a.value>0).length>1?'Persentase dihitung dari jumlah bobot positif.':'Isi bobot untuk setidaknya dua wilayah.'):'';
    function rows(root,arr,region){
      root.innerHTML='';
      arr.forEach((a,i)=>{
        const row=document.createElement('div');row.className='drow';
        const name=region?a.name:COUNTRY_BY_ISO[a.iso]?.name||a.iso;
        row.innerHTML='<input type="color" aria-label="Warna"><b></b><label style="width:61px">Detik<input type="number" step=".1" min="0" data-time></label>'+
          (region?'<label style="width:65px">Bobot<input type="number" step="any" min="0" data-weight></label>':'<label><input type="checkbox"> Bendera</label>')+
          '<button type="button" title="Hapus">×</button>';
        row.querySelector('b').textContent=name;row.title=name;
        const color=row.querySelector('[type=color]'),time=row.querySelector('[data-time]'),option=row.querySelector('[data-weight],[type=checkbox]');
        color.value=a.color||geoPalette[i%5];color.oninput=()=>a.color=color.value;
        time.value=+(+a.delay||0).toFixed(2);time.max=sc.duration;
        time.onchange=()=>{a.delay=bound(+time.value,0,sc.duration-.01);delete a.triggerWord;a.repeat=true;rebuildSfxCache();};
        if(region){option.value=a.value||0;option.onchange=()=>{a.value=Math.max(0,+option.value);syncDocEditor(sc);};}
        else{option.checked=a.pin??a.flagFill??false;option.onchange=()=>{a.pin=option.checked;getFlagBitmap(a.iso);};}
        row.querySelector('button').onclick=()=>{arr.splice(i,1);syncEditor();renderTimeline();rebuildSfxCache();};root.append(row);
      });
    }
    rows($id('edHighlightChips'),sc.highlights||[],false);rows($id('regionRows'),r,true);
    $id('edgeBox').hidden=(sc.highlights||[]).length<2;
    $id('edgeOn').checked=sc.showEdge??state.project.showEdge??false;
    $id('edgeOn').onchange=e=>{sc.showEdge=e.target.checked;syncDocEditor(sc);};
    $id('edgeTime').value=sc.edgeDelay??.65;$id('edgeTime').onchange=e=>sc.edgeDelay=Math.max(0,+e.target.value);
    $id('edgeNote').textContent=sc.showEdge&&sc.highlights?.length>=2&&!getEdges(sc.highlights[0].iso,sc.highlights[1].iso).length?'Tidak ada garis perbatasan bersama dalam data Natural Earth.':'';
  }
  function labelFields(sc){
    if(!isDoc())return;
    $id('edAssetList').querySelectorAll('[data-da]').forEach(b=>{
      const a=sc.assets[+b.dataset.da];if(a.type!=='map_label')return;
      const wrap=document.createElement('div');wrap.className='drow';
      wrap.innerHTML='<input data-label aria-label="Nama lokasi" style="width:100%"><label style="flex:1">Geser X<input data-key="dx" type="number"></label><label style="flex:1">Geser Y<input data-key="dy" type="number"></label><label style="flex:1">Sudut °<input data-key="rotation" type="number"></label>';
      const field=wrap.querySelector('[data-label]');field.value=a.label||'';field.oninput=()=>a.label=field.value;
      wrap.querySelectorAll('[data-key]').forEach(f=>{f.value=a[f.dataset.key]||0;f.oninput=()=>a[f.dataset.key]=+f.value;});
      b.parentElement.parentElement.append(wrap);
    });
  }
  function docDirect(sc,idx){
    const seen=new Set();
    sc.highlights=(sc.highlights||[]).filter(h=>h.iso&&!seen.has(h.iso)&&seen.add(h.iso)).slice(0,6);
    const old=state.project.scenes[idx-1], era=detectSceneEra(sc,state.project);
    sc.highlights.forEach((a,i)=>{
      const prev=old?.highlights?.find(h=>h.iso===a.iso);
      const c=COUNTRY_BY_ISO[a.iso];
      const w=c&&getSceneWordTimings(sc).find(q=>q.word.toLowerCase().replace(/[^a-z]/g,'')===c.name.split(' ')[0].toLowerCase());
      a.color=prev?.color||a.color||geoPalette[i];a.opacity=.76;a.pin=!era.isPreModern&&!!a.flagFill;a.delay=w?Math.min(w.start,sc.duration-.65):i*.52;
      if(w)a.triggerWord=w.word;
    });
    const pt=resolvePlaceMeta(sc.focusPlace);
    if(!sc.assets.length&&pt&&!sc.highlights.length)sc.assets.push({id:'focal-'+idx,type:'map_label',label:pt.name,lat:pt.lat,lon:pt.lon,dx:-85,dy:-90,delay:.5});
    sc.showEdge=sc.highlights.length>1&&/batas|bersebelahan|menyeberang|memisahkan/i.test(sc.narration);
    assignNarrationTriggers(sc);
    sc.docFly=idx===0?1.2:.95;sc.docPush=undefined;sc.docTurn=0;
  }

  // Gemini supplies one consistent story, real place names and relationships.
  // All visual attributes and the frame schedule are owned by this editor.
  const docScriptBrief=(topic,idea)=>[
    'Tulis cerita peta pendek berbahasa Indonesia untuk layar ponsel. Topik '+JSON.stringify(topic)+'. Sudut pilihan '+JSON.stringify(idea||null)+'.',
    'Kembalikan satu objek JSON. Isi title, primaryPlace, waypoints, scenes. Anda adalah EDITOR adegan, bukan hanya penulis naskah: untuk SETIAP adegan editlah selengkap editor manusia — ilustrasi benda, gerakan kamera, teks layar, bendera/warna negara yang disebut atau terlibat, zona, rute, angka, dan penanda — semuanya terikat cue kalimat narasi dan tepat konteks. TIDAK ada batas jumlah maksimum: tiap jenis boleh lebih dari 1 (banyak ilustrasi, banyak label, banyak bendera) asalkan tepat dan tidak saling menutupi. Minimal 4 elemen aktif dan 2 ilustrasi benda hanyalah lantai, bukan target berhenti; adegan yang kaya dan tepat lebih baik daripada adegan minim. Isi field edit tiap adegan: {camera:{intent,focus,zoom},texts:[{text,cue}],flags:[nama negara],zone,route,numbers:[{value,cue}],markers:[{label,cue}]}.'+
    ' Sertakan visual, elements, dan illustrations di setiap adegan. Setiap adegan WAJIB minimal 4 elemen aktif DAN minimal 2 ilustrasi benda di illustrations (terpisah hitungannya); adegan di bawah itu tidak diterima. Jangan berikan zoom, warna, atau kode.',
    'Buat 7–9 adegan, 90–105 kata total. Pertanyaan pembuka 5–9 kata yang wajar. Tiap adegan selanjutnya 9–16 kata, satu gagasan baru per kalimat. Jelaskan mekanisme yang bisa digambar dengan tindakan konkret dan jawab pembuka di akhir. Buat title tiap adegan berbeda, 2–4 kata, jelas dan spesifik, tanpa penomoran. Cerita dapat berupa alam, geografi, energi, teknologi, sejarah, ekonomi, transportasi atau masyarakat sesuai topik. Jangan memaksakan transportasi, konflik atau batas negara bila tidak relevan. Jangan mengulang pertanyaan atau menyisipkan statistik yang meragukan. Gunakan penanda seperti sekitar untuk perkiraan. Jangan membuat peristiwa, lokasi, angka, sebab, urutan sejarah, aturan, atau garis batas rekaan. Hindari klaim mutlak dan judul menyesatkan.',
    'primaryPlace adalah nama objek geografis utama yang paling spesifik. Satu lokasi yang sama harus selalu memakai nama lengkap yang sama dalam bahasa Indonesia. Sebutkan tempat yang relevan dalam dua kalimat awal. Jika topik nonspasial, boleh memakai contoh lokasi konkret yang benar. Bila tidak ada tempat relevan, biarkan lokasi dan negara kosong dan jelaskan proses dengan objek. Gunakan kata Danau, Sungai, Selat atau Laut sebagai bagian nama.',
    'Susun konteks regional, posisi objek, hubungan spasial, detail penyebab dan akibat, lalu konteks penutup. Jika membahas satu objek, tetap gunakan objek itu saat menerangkan proses atau angka. Jangan pindah benua untuk ilustrasi. Gunakan nama lokasi kedua hanya jika ia benar-benar relevan. Jangan ulang isi adegan.',
    'waypoints memuat lokasi nyata selain negara. Masukkan juga kedua ujung perjalanan dengan nama sama persis seperti narration. Jika tidak yakin pada koordinat, kosongkan keduanya dengan null. countries memuat satu atau dua nama negara yang memang terkait dengan adegan, atau []. Gunakan dua negara bertetangga saat menjelaskan batas. Jangan memasukkan nama tempat di luar narasi kecuali untuk konteks pembuka.',
    'relation harus salah satu dari overview, locate, border, compare, river, movement, process, detail, result, return. Untuk movement isi focusPlace sebagai asal dan secondPlace tujuan yang juga disebut dalam narasi. Untuk compare isi dua tempat. Angka hanya dalam narasi. Tulis angka beserta satuan yang mudah diucapkan dan tandai perkiraan sebagai perkiraan.',
    'Jangan pakai year kecuali tahun itu diucapkan persis pada narasi. Gunakan angka desimal dengan unit di narasi. Untuk tema sejarah gunakan kapal layar bila sesuai zaman. Pilih 2–4 jenis komposisi yang berguna untuk menjelaskan cerita. Pertahankan fokus lokasi saat beralih ke detail.',
    illustrationBrief(),
    'Struktur JSON {"title":"…","primaryPlace":"…","waypoints":[{"name":"…","kind":"city|lake|river|strait|port|island|region|sea","lat":null,"lon":null}],"scenes":[{"title":"2–4 kata","narration":"…","year":"","focusPlace":"…","secondPlace":"","relation":"locate","countries":[],"visual":{"mode":"map","cues":[]},"elements":[{"kind":"zone","label":"…","cue":"…","motion":"berdenyut"},{"kind":"asset","label":"…","cue":"…","motion":"bergerak"},{"kind":"title","label":"…","cue":"…","motion":"muncul bergeser"},{"kind":"caption","label":"subtitle karaoke","cue":"…","motion":"kata aktif menyala"}],"illustrations":[{"id":"…","cue":"…","mode":"bersama","slot":"atas","untilCue":"","impactCue":""}]}]}'
  ].join('\n');
  const docString=(v,n=100)=>typeof v==='string'?v.replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
  function docCountry(name){
    const value=docString(String(name||''),65);
    if(!value||findWater(value))return '';
    const c=exactNation(value)?.iso||(/^(?:[A-Za-z]{2}|[0-9]{1,3})$/.test(value)?normalizeIso(value):'');
    return c&&COUNTRY_BY_ISO[c]?c:'';
  }
  function geoPoint(name){
    if(!name)return null;
    const lake=findWater(name);
    if(lake){
      const geo=waters[lake.id],pos=fitPoints(primaryLine(geo));
      return {name:lake.name,lat:pos.lat,lon:pos.lon,kind:geo.type};
    }
    return exactNation(name)||resolvePlaceMeta(name);
  }
  function checkPlaces(list){
    if(!Array.isArray(list))return [];
    const used=new Set(), out=[];
    for(const place of list.slice(0,64)){
      const name=docString(place?.name||place?.label);
      const key=cleanName(name);
      if(!key||key.length<2||used.has(key)||/^(?:null|none|unknown|tidak diketahui|__proto__|constructor|prototype)$/.test(key))continue;
      const water=findWater(name);
      const point=water?geoPoint(name):exactNation(name)||resolveCatalogPlace(name);
      const lat=Number(place.lat),lon=Number(place.lon??place.lng);
      if(!point&&(!Number.isFinite(lat+lon)||place.lat==null||(place.lon??place.lng)==null||Math.abs(lat)>81||Math.abs(lon)>180||(!lat&&!lon)))continue;
      const kind=point?.kind||(['city','strait','island','port','lake','river','region','sea','base'].includes(place.kind)?place.kind:inferPlaceKind(name));
      out.push({name,id:/^[a-z0-9]{1,5}$/i.test(place.id||'')?String(place.id):'P'+out.length,kind,lat:point?.lat??lat,lon:point?.lon??lon,unverified:!point});
      used.add(key);
    }
    return out;
  }
  function normalizedScript(d){
    if(!Array.isArray(d?.scenes)||d.scenes.length>64)throw Error('Daftar adegan Gemini tidak valid. Coba susun naskah kembali.');
    const seen=new Set(),clean=[];
    for(const raw of d.scenes){
      const narration=docString(raw?.narration||raw?.text,1800).replace(/[*_#]+/g,'').trim(),key=cleanName(narration);
      if(!key||seen.has(key))continue;
      seen.add(key);
      if(Array.isArray(raw.illustrations)&&narration.split(/\s+/).length<=42){
        clean.push({raw,narration});continue;
      }
      const parts=narration.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ž])/u);
      const rows=[];
      for(const part of parts){
        const last=rows.at(-1);
        if(last&&(last+' '+part).split(/\s+/).length<=18)rows[rows.length-1]+=' '+part;
        else rows.push(part);
      }
      for(const line of rows){
        let words=line.split(/\s+/);
        while(words.length>22){
          let cut=words.slice(0,16).findLastIndex((w,i)=>i>=8&&/[,;]$/.test(w))+1;
          if(!cut)cut=Math.min(16,Math.ceil(words.length/2));
          clean.push({raw,narration:words.splice(0,cut).join(' ')});
        }
        if(words.length)clean.push({raw,narration:words.join(' ')});
      }
    }
    if(!clean.length||clean.length>64)throw Error('Narasi kosong atau terlalu panjang. Proyek aktif masih tersimpan di editor.');
    return clean;
  }
  function docReport(p,stage=''){
    const pending=p.scenes.flatMap((s,i)=>s.checkPosition?[i+1]:[]);
    const count=p.scenes.length,warning=pending.length?' Cek lokasi adegan '+pending.join(', ')+'.':'';
    const estimate=p.scenes.some(s=>s.measure)?' Cek angka dari narasi.':'';
    
    const report=count+' adegan tersusun. '+artSummary(p)+'Ubah di Editor adegan → Ilustrasi adegan.'+warning+estimate;
    $id('directorLog').textContent=(stage?stage+' ':'')+report;
    return report;
  }
  function acceptDocScript(d,topic,idea){
    const rows=normalizedScript(d),prev=state.project;
    const title=docString(idea?.title||d.title,165)||topic;
    const source=prev.source==='online'?'online':'archive';
    const p={title,topic,look:'doc',directorVersion:4,cinematic:prev.cinematic!==false,mapTheme:prev.mapTheme||'mkm_satellite',source,
      aspect:prev.aspect,fps:prev.fps||60,captionSize:prev.captionSize||28,captionY:prev.captionY,showTopHud:false,
      showCaptions:prev.showCaptions!==false,showSafeZone:false,sfxEnabled:prev.sfxEnabled!==false,bgmEnabled:!!prev.bgmEnabled,
      waypoints:{},scenes:[]};
    const places=checkPlaces(d.waypoints);
    const words=rows.reduce((n,row)=>n+row.narration.split(/\s+/).length,0);
    const pace=words>=78&&words<=126?bound(words/37,2.52,3.05):2.68;
    const start=Date.now();
    state.project=p;
    try{
      const approx=new Set();
      for(const pt of places){
        p.waypoints[pt.id.toUpperCase()]=pt;p.waypoints[pt.name.toLowerCase()]=pt;
        if(pt.unverified)approx.add(cleanName(pt.name));
      }
      const all=rows.map(x=>x.narration).join(' ');
      let primary=docString(d.primaryPlace);
      if(!geoPoint(primary)){
        const named=findWater(topic)||findWater(title)||findWater(all);
        primary=named?.name||extractMentionedPlaces(topic)[0]?.name||extractMentionedPlaces(all)[0]?.name||'';
      }
      p.primaryPlace=primary;
      const focus=geoPoint(primary);
      const pair=detectCountriesFromText(topic);
      for(const [i,{raw,narration}] of rows.entries()){
        let name=docString(raw.focusPlace||raw.place||raw.focusPoint);
        const body=findWater(narration),explicit=extractMentionedPlaces(narration);
        const hasRegion=/^(?:timur tengah|afrika|eropa|asia|dunia|asia tenggara|middle east|asia barat|bumi)$/i.test(name);
        let point=geoPoint(name);
        if(body)name=body.name;
        else if(explicit.length&&(!point||hasRegion))name=explicit[0].name;
        else if(!point||hasRegion)name=primary||name;
        point=geoPoint(name);
        if(point?.name)name=point.name;
        const relation=['overview','locate','border','compare','river','movement','process','detail','result','return'].includes(raw.relation)?raw.relation:'';
        const second=docString(raw.secondPlace);
        const countries=[...(Array.isArray(raw.countries)?raw.countries:[]),...(Array.isArray(raw.edit?.flags)?raw.edit.flags:[])].map(docCountry).filter(Boolean);
        const codes=[...new Set([...countries,...(!i||relation==='border'?pair:[])])].slice(0,4);
        const unverified=approx.has(cleanName(name))||approx.has(cleanName(second))||(!point&&!body&&!codes.length&&!!raw.focusPlace);
        const fallback=point||focus||COUNTRY_BY_ISO[codes[0]];
        const camera={lat:fallback?.lat||0,lon:fallback?.lon||0,zoom:fallback?4:1.75,pitch:0,bearing:0};
        const duration=+bound(narration.split(/\s+/).length/pace,i?2.65:2.45,Array.isArray(raw.illustrations)?16.5:8.1).toFixed(2);
        p.scenes.push({id:'story-'+start+'-'+i,title:docString(raw.title,60)||name||'Adegan '+(i+1),narration,year:docString(String(raw.year||''),24),
          focusPlace:name,duration,camera,assets:[],highlights:[],plan:{relation,codes,second,unverified,visual:visualSpec(raw.visual,narration),elements:elementPlan(raw.elements,narration),edit:editPlan(raw.edit),art:illustrationInstructions(raw.illustrations,narration)},cameraMotion:'still'});
      }
      composeStory(p);
      if(prev.source==='local'&&p.scenes.every(s=>s.camera.lat>30.5&&s.camera.lat<33&&s.camera.lon>34.65&&s.camera.lon<36.5&&s.camera.zoom<=10.9))p.source='local';
    }catch(e){state.project=prev;throw e;}
    state.project=prev;setPlaying(false);audioEng.clearVoice();$id('voiceBadge').textContent='';
    state.project=p;state.activeSceneIdx=0;priorShots=null;onlineErrors=0;attempts.clear();
    syncAllUiFromProject();seekTo(Math.min(1.86,p.scenes[0].duration*.82));docReport(p,'Naskah Gemini siap.');
  }
  function rebuildDocShots(index=-1){
    const p=state.project,before=structuredClone(p.scenes);setPlaying(false);
    try{
      composeStory(p,index);
      priorShots={project:p,rows:p.scenes,before};
      state.activeSceneIdx=Math.max(0,index);
      syncAllUiFromProject();seekTo(getSceneStartTime(state.activeSceneIdx));
      docReport(p,'Tampilan diperbarui di perangkat ini.');
    }catch(e){p.scenes=before;syncAllUiFromProject();throw e;}
  }
  $id('inputTopic').addEventListener('input',()=>{
    state.ideas=[];state.selectedIdeaIdx=0;$id('ideasContainer').replaceChildren();
  });


  // Label positions are selected inside visible country polygons, never on the other side of a border.
  function labelInCountry(iso,camera,wide,used){
    const vp=viewport(camera,wide?1280:720,wide?720:1280),{w,h}=vp;
    const rings=[];
    for(const ring of worldRingsByIso.get(iso)||[]){
      let lx=w,rx=0,top=h,bottom=0;
      const pts=ring.map(([lon,lat])=>{const m=vp.project(lat,lon);lx=Math.min(lx,m.x);rx=Math.max(rx,m.x);top=Math.min(top,m.y);bottom=Math.max(bottom,m.y);return m;});
      if(rx>lx&&bottom>top)rings.push({lx,rx,top,bottom,pts});
    }
    function inside(x,y){
      let hit=false;
      for(const r of rings){
        if(x<r.lx||x>r.rx||y<r.top||y>r.bottom)continue;
        let a=r.pts[r.pts.length-1];
        for(const b of r.pts){
          if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)hit=!hit;
          a=b;
        }
      }
      return hit;
    }
    let best=-Infinity,chosen;
    for(let x=w*.225;x<=w*.78;x+=w*.055)for(let y=h*.19;y<h*.625;y+=h*.05){
      if(used.some(u=>Math.abs(u.x-x)<245&&Math.abs(u.y-y)<87)||!inside(x,y))continue;
      let score=-Math.hypot((x-w*.5)*.55,y-h*.41)*.006;
      for(const a of [0,1.57,3.14,4.71])for(const r of [46,104])score+=+inside(x+r*Math.cos(a),y+r*.56*Math.sin(a));
      if(score>best){chosen={x,y};best=score;}
    }
    if(!chosen)return null;used.push(chosen);
    const x=chosen.x-w*.5,y=chosen.y-h*.5;
    return {lon:wrapLon(camera.lon+(vp.c*x+vp.s*y)*360/vp.size),lat:mLat(vp.cy+(vp.c*y-vp.s*x)/(vp.size*vp.k))};
  }
  function drawConnection(ctx,sc,t,v,k){
    const items=sc.link;
    if(!Array.isArray(items)||items.length!==2)return;
    const [a,b]=items.map(pt=>v.project(pt[1],pt[0]));
    const f=easeGeo((t-.62)/Math.max(.78,sc.duration*.57));
    if(f<=0||!a.visible||!b.visible)return;
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<4||len>v.w*2)return;
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    const at=q=>({x:a.x+dx*q+dy*q*(1-q)*.42,y:a.y+dy*q-dx*q*(1-q)*.42});
    ctx.moveTo(a.x,a.y);
    for(let j=1;j<=48;j++){const u=at(j/48*f);ctx.lineTo(u.x,u.y);}
    ctx.lineWidth=6.8*k;ctx.strokeStyle='#4e2b0e';ctx.stroke();
    ctx.lineWidth=3.7*k;ctx.strokeStyle='#ffef99';ctx.setLineDash([13*k,6*k]);ctx.stroke();ctx.setLineDash([]);
    const tip=at(f),prev=at(f-.01);ctx.translate(tip.x,tip.y);ctx.rotate(Math.atan2(tip.y-prev.y,tip.x-prev.x));
    ctx.beginPath();ctx.moveTo(7*k,0);ctx.lineTo(-13*k,10*k);ctx.lineTo(-9*k,0);ctx.lineTo(-13*k,-10*k);ctx.closePath();
    ctx.strokeStyle='#382514';ctx.lineWidth=k*3;ctx.stroke();ctx.fillStyle='#fff4a7';ctx.fill();ctx.restore();
  }

  // Draf lokal. Hanya nama dari katalog yang diberi koordinat secara otomatis.
  $id('openDraft').onclick=()=>{ $id('draftDialog').showModal();$id('draftText').focus(); };
  $id('cancelDraft').onclick=()=>$id('draftDialog').close();
  $id('makeDraft').onclick=()=>{
    const text=$id('draftText').value.trim();
    if(!text){$id('draftText').focus();return;}
    const rows=text.split(/\r?\n+/).map(r=>r.trim()).filter(Boolean);
    const sentences=rows.length===1?text.split(/(?<=[.?!])\s+(?=[A-ZÀ-Ž0-9])/):rows;
    let color=0;const palette=new Map(),p=state.project,wide=p.aspect==='16:9';
    const unknown=[];
    const story={directorVersion:4,cinematic:p.cinematic!==false,title:$id('draftName').value.trim()||sentences[0].split(' ').slice(0,7).join(' '),aspect:p.aspect,look:'doc',fps:p.fps||60,source:$id('draftSource').value,
      mapTheme:'mkm_satellite',showTopHud:false,showSafeZone:false,showCaptions:true,bgmEnabled:false,sfxEnabled:true,captionSize:p.captionSize||28,
      scenes:[],waypoints:{lake:{name:'Laut Mati',lat:31.45,lon:35.48,kind:'lake'},bank:{name:'Tepi Barat',lat:31.95,lon:35.215,kind:'region'},jor:{name:'Sungai Yordan',lat:32.04,lon:35.54,kind:'river'}}};
    story.topic=story.title;
    const previous=state.project;state.project=story;
    try{
      sentences.forEach((narration,i)=>{
        const ordered=extractMentionedPlaces(narration);
        const iso=detectCountriesFromText(narration).filter(c=>COUNTRY_BY_ISO[c]).sort((a,b)=>{
          const a1=ordered.findIndex(v=>v.iso===a),b1=ordered.findIndex(v=>v.iso===b);
          return (a1<0?999:a1)-(b1<0?999:b1);
        }).slice(0,2);
        const location=ordered.find(v=>v.kind!=='country'&&!iso.some(c=>COUNTRY_BY_ISO[c].name.toLowerCase()===v.name.toLowerCase()));
        const highlights=iso.map(c=>{
          if(!palette.has(c))palette.set(c,geoPalette[color++%geoPalette.length]);
          return {iso:c,flagFill:true,color:palette.get(c)};
        });
        const last=story.scenes[i-1], pts=[];
        const assets=[];
        let camera=last?{...last.camera}:{lat:12,lon:0,zoom:1.65,pitch:0,bearing:0};
        if(!location&&!iso.length)unknown.push(i+1);
        if(location&&iso.length<2){
          camera={...camera,lat:location.lat,lon:location.lon,zoom:['city','port','lake'].includes(location.kind)?8.1:6.8};
          assets.push({id:'loc-'+i,type:'map_label',label:location.name,lat:location.lat,lon:location.lon,dx:-106,dy:-112,delay:.4,color:'#fff3be'});
          highlights.forEach(h=>h.flagFill=false);
        }else if(iso.length){
          for(const code of iso){
            const c=COUNTRY_BY_ISO[code];
            for(const r of worldRingsByIso.get(code)||[])if(sphAngDeg(c.lat,c.lon,r[0][1],r[0][0])<39)for(const pt of r)pts.push(pt);
          }
          if(pts.length){
            const temp={};centerDoc(temp,pts,false);camera=temp.camera;
          }else {const c=COUNTRY_BY_ISO[iso[0]];camera={...camera,lat:c.lat,lon:c.lon,zoom:5.1};}
        }
        const duration=bound(Math.round(narration.split(/\s+/).length/2.68*10)/10,2.4,25);
        const sc={id:'local-'+Date.now()+'-'+i,year:'',camera,highlights,assets,narration,duration,
          title:location?.name||iso.map(c=>COUNTRY_BY_ISO[c].name).join(' dan ')||'Adegan '+(i+1),
          cameraMotion:!i?'orbital_dive':i===sentences.length-1?'zoom_out_reveal':'tactical_drift'};
        story.scenes.push(sc);docDirect(sc,i);sc.docPush=i===sentences.length-1&&i>0?-.32:.1;
      });
    unknown.length=0;unknown.push(...composeStory(story));
    }catch(e){state.project=previous;showToast('Naskah belum dapat dibaca. '+e.message);return;}
    state.project=previous;setPlaying(false);removeVoice();state.project=story;
    state.ideas=[];state.selectedIdeaIdx=0;state.activeSceneIdx=0;
    warmDocPreview();$id('draftDialog').close();seekTo(Math.min(1.85,story.scenes[0].duration*.8));syncAllUiFromProject();
    $id('directorLog').textContent=story.scenes.length+' adegan disusun dari naskah. '+(unknown.length?'Periksa posisi kamera untuk adegan '+unknown.join(', ')+'. Nama lokasi belum dikenali.':'Periksa kembali posisi kamera dan batas sebelum ekspor.');
  };

  function updateBuildProgressUI() {
    const scs = state.project.scenes || [];
    const built = scs.filter((s) => visualCount(s) > 0).length;
    const badge = document.getElementById('buildProgressBadge');
    if (badge) badge.textContent = `${built}/${scs.length} siap`;
    const btnCur = document.getElementById('btnBuildCurrentScene');
    if (btnCur) {
      const idx = Math.max(0, Math.min(state.activeSceneIdx, scs.length - 1));
      const isBuilt = visualCount(scs[idx]) > 0;
      btnCur.textContent = isBuilt ? `↻ Ulang Scene ${idx + 1}` : `✨ Bangun Scene ${idx + 1}`;
    }
  }
  function renderScriptList() {
    const listEl = document.getElementById('scriptList');
    listEl.innerHTML = state.project.scenes.map((sc, i) => {
      const cnt = visualCount(sc);
      const isAct = i === state.activeSceneIdx;
      return `
      <div data-select-scene="${i}" class="rounded-lg p-2 border cursor-pointer transition ${isAct ? 'bg-amber-500/10 border-amber-400/70' : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'}">
        <div class="flex items-center justify-between gap-1.5">
          <span class="font-bold text-slate-200 truncate">${i + 1}. ${escHtml(sc.title)}</span>
          <div class="flex items-center gap-1 shrink-0">
            <span class="px-1 py-0.5 rounded text-[8.5px] font-mono bg-slate-900 text-cyan-300">${Number(sc.duration || 0).toFixed(1)}s · ${(sc.wordTimings?.length || (sc.narration || '').trim().split(/\s+/).filter(Boolean).length)}k</span>
            <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${cnt > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">${isDoc()?(framing[sc.layout?.style]||'Peta')+' · '+allArt(sc).length+' ilustrasi · '+(sc.activeElements?.length||0)+' elemen aktif':cnt>0?cnt+' aset':'Kosong'}</span>
            <button type="button" data-build-scene="${i}" class="btn-build-one px-1.5 py-0.5 rounded text-[9px] font-extrabold ${cnt > 0 ? 'bg-slate-800 hover:bg-amber-500/25 text-amber-200' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'} disabled:opacity-40 transition">${cnt > 0 ? '↻ Ulang' : '✨ Bangun'}</button>
          </div>
        </div>
        <p class="text-[10.5px] text-slate-400 mt-1 line-clamp-2">${escHtml(sc.narration)}</p>
      </div>`;
    }).join('');
    listEl.querySelectorAll('[data-select-scene]').forEach((card) => {
      card.onclick = (ev) => {
        if (ev.target.closest('button[data-build-scene]')) return;
        const idx = Number(card.dataset.selectScene);
        state.activeSceneIdx = idx;
        seekTo(getSceneStartTime(idx) + (isDoc()?Math.min(state.project.scenes[idx].duration*.65,1.8):0.45));
        renderScriptList(); renderTimeline(); syncEditor();
      };
    });
    listEl.querySelectorAll('button[data-build-scene]').forEach((btn) => {
      btn.disabled = state.isBusy;
      btn.onclick = async (ev) => {
        ev.stopPropagation();
        const idx = Number(btn.dataset.buildScene);
        const key = getCanvasOrUserKey();
        setAiBusy(true);
        try {
          await runBuildSingleScene(idx, key, { autoFocus: true });
          setPlaying(true);
        } catch (e) { logEl.textContent = 'Error: ' + e.message; showToast(e.message); }
        finally { setAiBusy(false); }
      };
    });
    updateBuildProgressUI();
  }
  function renderTimeline() {
    const tr = document.getElementById('sceneTimelineTrack');
    tr.innerHTML = state.project.scenes.map((sc, i) => {
      const act = i === state.activeSceneIdx;
      return `<button type="button" data-j="${i}" class="shrink-0 w-32 rounded-lg p-1.5 text-left border transition ${act ? 'bg-amber-500/15 border-amber-400' : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'}">
        <div class="flex justify-between text-[10px]">
          <span class="font-extrabold text-emerald-300">S${i + 1} · ${Number(sc.duration).toFixed(1)}s</span>
          <span class="text-slate-500 font-mono">${isDoc()?allArt(sc).length+' ilustrasi':visualCount(sc)+' aset'}</span>
        </div>
        <div class="text-[11px] font-bold text-slate-100 truncate mt-0.5">${escHtml(sc.title)}</div>
      </button>`;
    }).join('');
    tr.querySelectorAll('button[data-j]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.j);
        const startT = getSceneStartTime(idx);
        state.activeSceneIdx = idx;
        seekTo(startT + (isDoc()?Math.min(state.project.scenes[idx].duration*.65,1.8):0.45));
        syncEditor();
        renderScriptList();
        renderTimeline();
      };
    });
  }
  function updateCamStatsUI() {
    const sc = state.project.scenes[state.activeSceneIdx]; if (!sc) return;
    const cam = (state.manualExplore && state.manualCam) ? state.manualCam : (sc.camera || { lat: 0, lon: 0, zoom: 3, pitch: 24 });
    document.getElementById('edCamStats').innerHTML = `<div>LAT:${(cam.lat || 0).toFixed(1)}</div><div>LON:${(cam.lon || 0).toFixed(1)}</div><div>Z:${(cam.zoom || 3).toFixed(2)}</div><div>TILT:${(cam.pitch ?? 24).toFixed(0)}°</div>`;
  }
  function syncEditor() {
    const sc = state.project.scenes[state.activeSceneIdx]; if (!sc) return;
    document.getElementById('edTitle').value = sc.title || '';
    document.getElementById('edYear').value = sc.year || '';
    document.getElementById('edDuration').value = sc.duration || 5;
    document.getElementById('edNarration').value = sc.narration || '';
    const wtList = document.getElementById('edWordTimingsList');
    const wtMeta = document.getElementById('edWordTimingMeta');
    if (wtList) {
      const wts = getSceneWordTimings(sc);
      if (wtMeta) wtMeta.textContent = `${wts.length} kata · ${sc.audioAnalyzed === 'whisper' ? '✓ Whisper Presisi' : (sc.audioAnalyzed ? 'Audio AI' : 'Estimasi/DSP')}`;
      wtList.innerHTML = wts.length
        ? wts.map((w) => `<span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-200"><span class="text-cyan-400">${Number(w.start).toFixed(1)}s</span> ${escHtml(w.word)}</span>`).join('')
        : '<span class="text-slate-500">Belum ada transkrip kata.</span>';
    }
    document.getElementById('edCamMotion').value = sc.cameraMotion || 'tactical_drift';
    updateCamStatsUI();
    const hc = document.getElementById('edHighlightChips');
    hc.innerHTML = (sc.highlights || []).map((h) => `<span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900 border border-slate-700 text-[10.5px]">${escHtml(COUNTRY_BY_ISO[h.iso]?.name || h.iso)} <span class="text-[9px] text-slate-400">${h.flagFill ? 'FLAG' : 'FILL'}</span> <button type="button" data-rh="${escHtml(h.iso)}" class="text-slate-500 hover:text-rose-400">×</button></span>`).join('');
    hc.querySelectorAll('button[data-rh]').forEach((b) => { b.onclick = () => { sc.highlights = (sc.highlights || []).filter((x) => x.iso !== b.dataset.rh); syncEditor(); }; });
    const al = document.getElementById('edAssetList');
    document.getElementById('edAssetCount').textContent = `Elemen Aktif di Scene (${(sc.assets || []).length})`;
    al.innerHTML = (sc.assets || []).map((a, i) => {
      const sub = a.label ? ' · ' + a.label : (a.name ? ' · ' + a.name : (a.headline ? ' · ' + a.headline : (a.title ? ' · ' + a.title : '')));
      return `<div class="rounded-lg bg-slate-950/90 border border-slate-800 p-2 space-y-1">
        <div class="flex justify-between items-center gap-2">
          <span class="font-mono text-[10.5px] font-bold text-amber-300 truncate">${escHtml(a.type + sub)}</span>
          <button type="button" data-da="${i}" class="text-slate-500 hover:text-rose-400 text-xs">✕</button>
        </div>
        <div class="grid grid-cols-2 gap-1">
          <input data-tw="${i}" value="${escHtml(a.triggerWord || '')}" placeholder="Trigger kata" class="rounded bg-slate-900 border border-slate-700/70 px-2 py-1 text-[10.5px]" />
          <input data-dl="${i}" type="number" step="0.1" min="0" value="${escHtml(a.delay ?? '')}" placeholder="Delay (detik)" class="rounded bg-slate-900 border border-slate-700/70 px-2 py-1 text-[10.5px] font-mono" />
        </div>
      </div>`;
    }).join('');
    al.querySelectorAll('button[data-da]').forEach((b) => { b.onclick = () => { sc.assets.splice(Number(b.dataset.da), 1); rebuildSfxCache(); syncEditor(); renderTimeline(); }; });
    al.querySelectorAll('input[data-tw]').forEach((inp) => { inp.onchange = () => { const a = sc.assets[Number(inp.dataset.tw)]; if (!a) return; a.triggerWord = inp.value.trim() || undefined; if (a.triggerWord) a.delay = undefined; rebuildSfxCache(); }; });
    al.querySelectorAll('input[data-dl]').forEach((inp) => { inp.onchange = () => { const a = sc.assets[Number(inp.dataset.dl)]; if (!a) return; a.delay = inp.value === '' ? undefined : Math.max(0, Number(inp.value) || 0); rebuildSfxCache(); }; });
    syncDocEditor(sc);labelFields(sc);
    const aiPanel=document.getElementById('aiEditList');
    if(aiPanel){
      const ed=sc.plan?.edit||{},rows=[];
      const push=(k,v)=>{if(v)rows.push('<div><b style="color:#fcd34d">'+k+'</b> '+escHtml(v)+'</div>');};
      push('Ilustrasi ('+allArt(sc).length+'):',allArt(sc).map(a=>(artDict.get(a.id)?.label||a.id)+' “'+(a.cue||'')+'” '+a.start.toFixed(1)+'–'+a.end.toFixed(1)+' dtk').join(' · '));
      push('Kamera:',[sc.cameraMotion,ed.camera?.intent,ed.camera?.focus,ed.camera?.zoom,'zoom '+(sc.camera?.zoom?.toFixed?.(2)??sc.camera?.zoom)].filter(Boolean).join(' · '));
      push('Teks layar:',[sc.layout?.header,...(ed.texts||[]).map(t=>t.text)].filter(Boolean).join(' · '));
      push('Bendera/warna negara:',(sc.highlights||[]).map(h=>(COUNTRY_BY_ISO[h.iso]?.name||h.iso)+(h.flagFill?' (bendera)':' (warna)')).join(' · ')||(ed.flags||[]).join(' · '));
      push('Zona:',ed.zone||sc.focusPlace||'');
      push('Rute:',ed.route||(sc.link?'rute tergambar di peta':''));
      push('Angka:',(ed.numbers||[]).map(n=>n.value).join(' · ')||(sc.measure?'angka dari narasi':''));
      push('Penanda:',[...(ed.markers||[]).map(m=>m.label),...(sc.assets||[]).filter(a=>a.type==='map_label').map(a=>a.label)].filter(Boolean).join(' · '));
      push('Elemen aktif ('+(sc.activeElements||[]).length+'):',(sc.activeElements||[]).join(' · '));
      push('Rencana elemen AI:',(sc.plan?.elements||[]).map(e=>e.kind+':'+e.label).join(' · '));
      aiPanel.innerHTML=rows.length?rows.join(''):'<span style="color:#94a3b8">Belum ada hasil editan AI untuk adegan ini.</span>';
      const cnt=document.getElementById('aiEditCount');
      if(cnt)cnt.textContent=allArt(sc).length+' ilustrasi · '+(sc.activeElements||[]).length+' elemen aktif · '+(sc.highlights||[]).length+' negara';
    }
  }
  function setPlaying(flag) {
    if(state.isEncoding&&flag)return;
    state.isPlaying = flag;
    state.manualExplore = false;
    state.manualCam = null;
    document.getElementById('btnPlayPause').textContent = flag ? '❚❚' : '▶';
    if (flag) {
      state.playAnchorTime = state.playTime;
      state.playAnchorWallMs = performance.now();
      state.firedSfx.clear();
      audioEng.setBgm(true);
      audioEng.startVoice(state.playTime);
    } else {
      audioEng.setBgm(false);
      audioEng.stopVoice();
    }
  }
  function seekTo(t, restartVoice = true) {
    state.playTime = Math.max(0, Math.min(getTotalDuration() - 0.01, t));
    state.playAnchorTime = state.playTime;
    state.playAnchorWallMs = performance.now();
    state.manualExplore = false;
    state.manualCam = null;
    state.firedSfx.clear();
    if (state.isPlaying) {
      if (restartVoice) audioEng.startVoice(state.playTime);
      else audioEng.stopVoice();
    }
  }

  function applyToggleStyle(id, active) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `px-2 py-1 rounded-lg border font-semibold transition ${active ? 'bg-slate-800 border-amber-500/40 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-500'}`;
  }
  function setAspect(r) {
    state.project.aspect = r === '16:9' ? '16:9' : '9:16';
    const sw = document.getElementById('stageWrapper');
    if (state.project.aspect === '9:16') {
      sw.style.cssText = 'height:min(560px,calc(100vh - 235px));max-width:100%;aspect-ratio:9/16;';
      compCanvas.width = 1080; compCanvas.height = 1920;
    } else {
      sw.style.cssText = 'width:100%;max-width:min(880px,calc((100vh - 235px)*16/9));aspect-ratio:16/9;';
      compCanvas.width = 1920; compCanvas.height = 1080;
    }
    document.getElementById('btnRatio916').className = `px-2 py-1 rounded-md font-bold transition ${state.project.aspect === '9:16' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`;
    document.getElementById('btnRatio169').className = `px-2 py-1 rounded-md font-bold transition ${state.project.aspect === '16:9' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`;
    setTimeout(() => globeCtrl?.resize(), 60);
    resizeStage();
  }
  function syncAllUiFromProject() {
    autoLayout(state.project);$id('cinematic').checked=state.project.cinematic!==false;
    refreshEngine();
    setAspect(state.project.aspect || '9:16');
    const theme = TILE_URLS[state.project.mapTheme] ? state.project.mapTheme : 'mkm_satellite';
    state.project.mapTheme = theme;
    document.getElementById('selMapTheme').value = theme;
    globeCtrl?.setTheme(theme);
    applyToggleStyle('btnToggleCaptions', Boolean(state.project.showCaptions));
    applyToggleStyle('btnToggleHud', Boolean(state.project.showTopHud));
    applyToggleStyle('btnToggleSafe', Boolean(state.project.showSafeZone));
    applyToggleStyle('btnToggleBgm', Boolean(state.project.bgmEnabled));
    document.getElementById('btnToggleSfx').textContent = state.project.sfxEnabled ? 'SFX ON' : 'SFX OFF';
    document.getElementById('inputTopic').value = state.project.topic || '';
    preloadProjectFlags(state.project);
    rebuildSfxCache();
    renderScriptList();
    renderTimeline();
    syncEditor();
  }

  const exportBox=$id('exportDialog'),statusText=$id('exportInfo'),bar=$id('exportBar');
  let exportCancelled=false, pendingApproval=null, voiceReady=Promise.resolve(), demoVoice='';
  function checkStopped(){if(exportCancelled)throw Error('Ekspor dibatalkan.');}
  function cancelExport(){exportCancelled=true;if(pendingApproval)pendingApproval(false);}
  $id('cancelRender').onclick=cancelExport;
  exportBox.oncancel=e=>{e.preventDefault();cancelExport();};
  async function openDemoAudio() {
    const project=state.project;
    const data=project.voiceData||(project.demoAudio&&demoVoice);
    if(!data)return;
    const r=await fetch(data);const b=await r.arrayBuffer();
    const decoded=await new OfflineAudioContext(1,1,48000).decodeAudioData(b);
    if(project===state.project&&(project.voiceData||project.demoAudio)){
      audioEng.voiceBuf=decoded;
      $id('voiceBadge').textContent='✓ '+decoded.duration.toFixed(1)+' d';
    }
  }
  function loadVoice(){
    voiceReady=openDemoAudio().catch(()=>showToast('Audio proyek gagal dibaca. Silakan muat ulang narasi.'));
  }
  function mixTrack(duration){
    const ac=new OfflineAudioContext(2,Math.ceil(duration*48000),48000);
    const mixer={...audioEng,ctx:ac,master:ac.createGain(),bgmOn:false,bgmGain:null,ensure:()=>ac};
    mixer.master.gain.value=.9;mixer.master.connect(ac.destination);
    if(audioEng.voiceBuf){
      const v=ac.createBufferSource();v.buffer=audioEng.voiceBuf;v.connect(mixer.master);v.start();
    }
    if(state.project.bgmEnabled){
      mixer.setBgm(true);mixer.bgmGain.gain.setTargetAtTime(.0001,Math.max(0,duration-.4),.1);
    }
    if(state.project.sfxEnabled)for(const ev of sfxCache)if(ev.t<duration)mixer.playSfx(ev.k,ev.t);
    return ac.startRendering();
  }
  async function prepareAtlas(duration){
    const requests=new Map(),essentials=new Set(),camList=state.project.scenes,src=sourceId();
    function sample(t){
      const {index,localTime}=getSceneAtTime(t);
      if(enhanced(camList[index])&&camList[index].layout.unlocated)return;const v=viewport(docCamera(camList,index,localTime),compCanvas.width,compCanvas.height);
      for(const task of mapTasks(v)){
        const local=task.source==='archive'&&pack[task.id.split('/')[1]];
        if(!local)essentials.add(task.id);
        requests.set(task.id,task);
      }
    }
    for(let t=0;t<duration;t+=.085)sample(t);sample(duration);
    let online=0;
    const jobs=[...requests.values()].filter(t=>!atlasCache.has(t.id)).sort((a,b)=>Number(essentials.has(a.id))-Number(essentials.has(b.id)));
    let cursor=0,complete=0;
    const worker=async()=>{
      while(cursor<jobs.length){
        checkStopped();const task=jobs[cursor++];
        if(essentials.has(task.id)&&(onlineErrors>=12||++online>1100))continue;
        await pullTile(task);complete++;
        if(complete%6===0){
          statusText.textContent='Menyiapkan citra peta  ·  '+complete+' / '+jobs.length;
          bar.value=.12*complete/jobs.length;
        }
      }
    };
    onlineErrors=0;attempts.clear();
    await Promise.all(Array.from({length:8},worker));checkStopped();
    const missing=[...essentials].filter(id=>!atlasCache.has(id)).length;
    if(missing){
      const more=$id('continueRender');
      statusText.textContent=missing+' potongan peta HD belum tersedia. Lanjutkan dengan cadangan NASA yang lebih buram di area tersebut, atau batalkan dan ulangi saat koneksi membaik.';
      more.hidden=false;
      const yes=await new Promise(ok=>{pendingApproval=ok;more.onclick=()=>ok(true);});
      pendingApproval=null;more.hidden=true;if(!yes)exportCancelled=true;checkStopped();
    }
    freezeTiles=true;
  }
  async function preciseExport(){
    if(state.isBusy||state.isEncoding||state.isRecording)return showToast('Tunggu proses aktif selesai dahulu.');
    const fps=+state.project.fps||60,w=compCanvas.width,h=compCanvas.height;
    const video={codec:'avc1.42002a',framerate:fps,width:w,height:h,bitrate:fps===60?20000000:13000000,latencyMode:'quality',avc:{format:'avc'}};
    const config={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000};
    const p=state.project;
    const oldTime=state.playTime,oldScene=state.activeSceneIdx;
    let ve,ae,failed;
    setPlaying(false);state.isEncoding=true;state.isRecording=true;exportCancelled=false;
    statusText.textContent='Memeriksa codec dan menyiapkan font…';bar.value=0;exportBox.showModal();
    try{
      await voiceReady;
      const length=getTotalDuration(),spoken=audioEng.voiceBuf?.duration||0;
      const dur=spoken>0&&spoken<=length+2?Math.max(length,spoken+.24):length;
      const frames=Math.ceil(dur*fps-1e-7);
      const hasAudio=!!(p.bgmEnabled||p.sfxEnabled||audioEng.voiceBuf);
      if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(video)).supported||(hasAudio&&(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(config)).supported)))throw Error('Codec MP4 tidak tersedia. Gunakan opsi Rekam langsung atau Chrome terbaru.');
      await document.fonts.load('italic 900 46px Merriweather');await document.fonts.ready;
      rebuildSfxCache();preloadProjectFlags(p);
      if(p.scenes[0].cameraMotion==='orbital_dive')await Promise.all(initDive()?.pending||[]);await prepareAtlas(dur);
      for(let n=0;n<100&&(flagLoading.size||iconPending.size);n++)await delayMs(20);
      checkStopped();
      const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),fastStart:'in-memory',firstTimestampBehavior:'offset',video:{codec:'avc',width:w,height:h,frameRate:fps},...(hasAudio?{audio:{codec:'aac',numberOfChannels:2,sampleRate:48000}}:{})});
      const error=e=>{failed=e;};
      const check=()=>{checkStopped();if(failed)throw failed;};
      if(hasAudio){
        statusText.textContent='Mencampur narasi dan efek…';
        const pcm=await mixTrack(frames/fps);
        ae=new AudioEncoder({error,output:(c,m)=>{try{mux.addAudioChunk(c,m);}catch(e){error(e);}}});ae.configure(config);
        for(let i=0;i<pcm.length;i+=4096){
          const n=Math.min(4096,pcm.length-i), samples=new Float32Array(n*2);
          for(let ch=0;ch<2;ch++)samples.set(pcm.getChannelData(ch).subarray(i,i+n),ch*n);
          const data=new AudioData({format:'f32-planar',data:samples,numberOfChannels:2,numberOfFrames:n,sampleRate:48000,timestamp:Math.round(i*1e6/48000)});
          ae.encode(data);data.close();while(ae.encodeQueueSize>12){await delayMs(3);check();}
        }
        await ae.flush();check();ae.close();
      }
      ve=new VideoEncoder({error,output:(c,m)=>{try{mux.addVideoChunk(c,m);}catch(e){error(e);}}});ve.configure(video);
      const time=i=>Math.round(i*1e6/fps);
      let last=-1;
      for(let i=0;i<frames;i++){
        check();while(ve.encodeQueueSize>6){await delayMs(3);check();}
        const info=renderFrame(compCtx,w,h,p,i/fps);
        const frame=new VideoFrame(compCanvas,{timestamp:time(i),duration:time(i+1)-time(i)});
        ve.encode(frame,{keyFrame:i%(2*fps)===0||last!==info.index});frame.close();last=info.index;
        if(i%6===0){
          bar.value=.13+.86*(i+1)/frames;
          statusText.textContent='Adegan '+(info.index+1)+' / '+p.scenes.length+'  ·  '+(i+1)+' / '+frames+' frame  ·  '+fps+' fps';
          await delayMs(0);
        }
      }
      await ve.flush();check();ve.close();mux.finalize();bar.value=1;
      const blob=new Blob([mux.target.buffer],{type:'video/mp4'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
      a.download=(p.title||'geostory').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')+'-'+fps+'fps.mp4';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),45000);
      showToast('MP4 siap  ·  '+w+' × '+h+'  ·  '+fps+' fps');
    }catch(e){if(!exportCancelled)console.warn(e);showToast(e.message||'Gagal mengekspor. Pilih Rekam langsung.');}
    finally{
      if(ve&&ve.state!=='closed')ve.close();if(ae&&ae.state!=='closed')ae.close();
      state.isEncoding=false;state.isRecording=false;freezeTiles=false;state.activeSceneIdx=oldScene;seekTo(oldTime);
      $id('continueRender').hidden=true;exportBox.close();pendingApproval=null;
    }
  }

  let mediaRecorder = null, recChunks = [];
  function toggleExportRecording() {
    if (state.isRecording && mediaRecorder) {
      try { mediaRecorder.stop(); } catch {}
      return;
    }
    if (typeof MediaRecorder === 'undefined' || typeof compCanvas.captureStream !== 'function') {
      showToast('Browser ini belum mendukung rekaman video MediaRecorder.');
      return;
    }
    try {
      audioEng.ensure();
      const tracks = [...compCanvas.captureStream(30).getVideoTracks()];
      if (audioEng.recDest?.stream) tracks.push(...audioEng.recDest.stream.getAudioTracks());
      const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
      recChunks = [];
      mediaRecorder = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 16000000 } : { videoBitsPerSecond: 16000000 });
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onerror = () => {
        state.isRecording = false;
        document.getElementById('recBadge').classList.add('hidden');
        document.getElementById('btnExportVideo').textContent = 'Export HD';
        setPlaying(false);
        showToast('Gagal merekam video.');
      };
      mediaRecorder.onstop = () => {
        state.isRecording = false;
        document.getElementById('recBadge').classList.add('hidden');
        document.getElementById('btnExportVideo').textContent = 'Export HD';
        setPlaying(false);
        if (!recChunks.length) return;
        const b = new Blob(recChunks, { type: mime || 'video/webm' }), u = URL.createObjectURL(b), a = document.createElement('a');
        a.href = u; a.download = `${(state.project.title || 'geostory-mkm').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${ext}`; a.click();
        setTimeout(() => URL.revokeObjectURL(u), 5000);
        showToast(`Video .${ext.toUpperCase()} HD berhasil diunduh!`);
      };
      seekTo(0);
      state.isRecording = true;
      document.getElementById('recBadge').classList.remove('hidden');
      document.getElementById('btnExportVideo').textContent = 'Stop Rekam';
      mediaRecorder.start(250);
      setPlaying(true);
      showToast(`Merekam (${ext.toUpperCase()} 16 Mbps)... otomatis berhenti di akhir video.`);
    } catch (err) {
      state.isRecording = false;
      document.getElementById('recBadge').classList.add('hidden');
      document.getElementById('btnExportVideo').textContent = 'Export HD';
      showToast('Gagal memulai rekaman: ' + (err?.message || err));
    }
  }

  // Interactive Pointer Drag / Tilt / Wheel Zoom on WebGL 3D Globe when paused
  const dragState = { active: false, moved: false, rightOrShift: false, startX: 0, startY: 0, lastX: 0, lastY: 0 };
  compCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
  compCanvas.addEventListener('pointerdown', (e) => {
    dragState.active = true;
    dragState.moved = false;
    dragState.rightOrShift = e.button === 2 || e.shiftKey;
    dragState.startX = dragState.lastX = e.clientX;
    dragState.startY = dragState.lastY = e.clientY;
    compCanvas.setPointerCapture(e.pointerId);
  });
  compCanvas.addEventListener('pointermove', (e) => {
    if (!dragState.active) return;
    const dx = e.clientX - dragState.lastX, dy = e.clientY - dragState.lastY;
    if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 5) {
      dragState.moved = true;
      if (state.isPlaying) setPlaying(false);
    }
    if (!dragState.moved || !globeCtrl || globeCtrl.isMapLibre) return;
    if (!state.manualExplore || !state.manualCam) {
      state.manualExplore = true;
      state.manualCam = globeCtrl.getCurrentCamera();
    }
    if (dragState.rightOrShift) {
      state.manualCam.bearing = 0;
      state.manualCam.pitch = Math.max(0, Math.min(42, (state.manualCam.pitch ?? 22) - dy * 0.28));
    } else {
      if(isDoc()){const cam=state.manualCam, v=viewport(cam,compCanvas.clientWidth,compCanvas.clientHeight);cam.lon=wrapLon(cam.lon-(v.c*dx+v.s*dy)*360/v.size);cam.lat=bound(mLat(mY(cam.lat)+(v.s*dx-v.c*dy)/(v.size*v.k)),-81,81);}else{
      const scale = 0.24 / Math.pow(1.6, Math.max(0, (state.manualCam.zoom || 2) - 1));
      state.manualCam.lon = (((state.manualCam.lon - dx * scale) + 540) % 360) - 180;
      state.manualCam.lat = Math.max(-80, Math.min(80, state.manualCam.lat + dy * scale));
      }
    }
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    updateCamStatsUI();
  });
  compCanvas.addEventListener('pointerup', (e) => {
    if (!dragState.active) return;
    const wasClick = !dragState.moved && e.button === 0;
    dragState.active = false;
    try { compCanvas.releasePointerCapture(e.pointerId); } catch {}
    if (wasClick) setPlaying(!state.isPlaying);
  });
  compCanvas.addEventListener('wheel', (e) => {
    if (globeCtrl?.isMapLibre) return;
    e.preventDefault();
    if (state.isPlaying) setPlaying(false);
    if (!state.manualExplore || !state.manualCam) {
      state.manualExplore = true;
      state.manualCam = globeCtrl ? globeCtrl.getCurrentCamera() : { ...state.project.scenes[state.activeSceneIdx].camera };
    }
    state.manualCam.zoom = Math.max(isDoc()?1.55:1.0, Math.min(isDoc()?15:7.5, (state.manualCam.zoom || 2.5) - e.deltaY * 0.0025));
    updateCamStatsUI();
  }, { passive: false });

  // Populate selects & presets
  const PRESETS = [
    'Dari cahaya matahari ke listrik',
    'Mengapa hujan turun di pegunungan?',
    'Sejarah perdagangan rempah',
    'Perbatasan Indonesia dan Malaysia', 'Dari Jakarta ke Singapura', 'Bagaimana gunung api meletus?'
  ];
  document.getElementById('topicPresets').innerHTML = PRESETS.map((p, i) => `<button type="button" data-p="${i}" class="px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-[10px] text-slate-300 truncate max-w-full">${escHtml(p)}</button>`).join('');
  document.querySelectorAll('#topicPresets button').forEach((b) => { b.onclick = () => { document.getElementById('inputTopic').value = PRESETS[Number(b.dataset.p)];$id('inputTopic').dispatchEvent(new Event('input')); }; });
  document.getElementById('selCountryIso').innerHTML = RAW_COUNTRIES.slice().sort((a, b) => a[2].localeCompare(b[2])).map(([iso, a2, nm]) => `<option value="${iso}">${escHtml(nm)} (${a2.toUpperCase()})</option>`).join('');
  document.getElementById('selCountryIso').value = '360';
  document.getElementById('selPictogram').innerHTML = PICTOGRAM_LIST.map(([k, l]) => `<option value="${k}">${escHtml(l)}</option>`).join('');
  const QS = [
    ['population_cluster', 'Klaster Populasi'], ['range_ring', 'Ring Jangkauan'], ['glowing_pipeline', 'Pipa Bercahaya'],
    ['tapered_arrow', 'Panah Gradien'], ['border_trace', 'Border Kuning'], ['explosion', 'Ledakan Fireball'],
    ['leader_cutout', 'Cutout Tokoh'], ['hook_banner', 'Hook Banner'],
    ['hud_line_chart', 'Grafik Garis'], ['callout_stat', 'Callout Angka'], ['flagpole', 'Bendera 3D']
  ];
  document.getElementById('quickSpawnGrid').innerHTML = QS.map(([k, l]) => `<button type="button" data-sp="${k}" class="py-1.5 px-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-semibold truncate">+ ${escHtml(l)}</button>`).join('');

  function spawnQuickAsset(kind) {
    const sc = state.project.scenes[state.activeSceneIdx]; if (!sc) return;
    if (!Array.isArray(sc.assets)) sc.assets = [];
    const id = `u-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const lat = sc.camera?.lat ?? 20, lon = sc.camera?.lon ?? 105, jit = () => isDoc()?0:(Math.random() - 0.5) * 4;
    const iso = document.getElementById('selCountryIso').value;
    if(isDoc()&&(kind==='explosion'||(kind==='unit_move'&&artDict.has($id('selUnitKind').value)))){
      applyArt(s=>{s.artMode=kind==='explosion'?'explosion':$id('selUnitKind').value;delete s.artDelay;});
      showToast('Ilustrasi adegan diperbarui.');return;
    }
    let a = null;
    if (kind === 'pictogram') { const k = document.getElementById('selPictogram').value; a = { id, type: 'pictogram', icon: k, lat: lat + jit(), lon: lon + jit(), label: (PICTOGRAM_LIST.find((x) => x[0] === k) || ['', 'Aset'])[1], delay: 0.4 }; }
    else if (kind === 'unit_move') { const u = document.getElementById('selUnitKind').value; a = { id, type: 'unit_move', unit: u, flagIso: iso, explodeOnImpact: u === 'ballistic_missile', duration: 2.6, delay: 0.4, path: [[lat - 4, lon - 6], [lat + 1, lon], [lat + 4, lon + 6]] }; }
    else if (kind === 'population_cluster') a = { id, type: 'population_cluster', lat: lat + jit(), lon: lon + jit(), count: 8, label: '80 JUTA JIWA', color: '#fef08a', delay: 0.4 };
    else if (kind === 'range_ring') a = { id, type: 'range_ring', lat, lon, radiusKm: 2000, color: '#ec4899', title: 'RADIUS RUDAL', distanceLabel: '2.000 KM', delay: 0.4 };
    else if (kind === 'glowing_pipeline') a = { id, type: 'glowing_pipeline', color: '#fbbf24', label: 'JALUR ENERGI', delay: 0.3, path: [[lat + 5, lon - 4], [lat, lon], [lat - 5, lon + 4]] };
    else if (kind === 'tapered_arrow') a = { id, type: 'tapered_arrow', color: '#ea580c', secondaryColor: '#facc15', delay: 0.3, path: [[lat + 4, lon - 4], [lat, lon + 1], [lat - 4, lon + 5]] };
    else if (kind === 'border_trace') a = { id, type: 'border_trace', color: '#facc15', delay: 0.3, path: [[lat + 3, lon - 5], [lat + 1, lon], [lat - 2, lon + 5]] };
    else if (kind === 'explosion') a = { id, type: 'explosion', lat: lat + jit(), lon: lon + jit(), scale: 1.15, delay: 0.5 };
    else if (kind === 'leader_cutout') a = { id, type: 'leader_cutout', xPct: 0.5, yPct: 0.36, name: 'Tokoh Kunci', iso, quote: 'Pernyataan strategis penting...', delay: 0.4 };
    else if (kind === 'hook_banner') a = { id, type: 'hook_banner', headline: sc.title || 'KENAPA INI TERJADI?', subline: 'ANALISIS GEOPOLITIK', color: '#dc2626', yPct: 0.2, delay: 0.15 };
    else if (kind === 'hud_line_chart') a = { id, type: 'hud_line_chart', title: 'TREN DATA (2020–2026)', color: '#facc15', xPct: 0.5, yPct: 0.6, delay: 0.4, points: [{ label: '2020', value: 45 }, { label: '2022', value: 80 }, { label: '2024', value: 125 }, { label: '2026', value: 190 }] };
    else if (kind === 'callout_stat') a = { id, type: 'callout_stat', value: '2.750 KM', label: 'JARAK STRATEGIS', color: '#facc15', xPct: 0.5, yPct: 0.22, delay: 0.4 };
    else if (kind === 'flagpole') a = { id, type: 'flagpole', lat: lat + jit(), lon: lon + jit(), iso, delay: 0.3 };
    if (a) { sc.assets.push(a); rebuildSfxCache(); syncEditor(); renderTimeline(); showToast(`Aset "${a.type}" ditambahkan!`); }
  }
  document.getElementById('btnSpawnPic').onclick = () => spawnQuickAsset('pictogram');
  document.getElementById('btnSpawnUnit').onclick = () => spawnQuickAsset('unit_move');
  document.querySelectorAll('#quickSpawnGrid button').forEach((b) => { b.onclick = () => spawnQuickAsset(b.dataset.sp); });

  // Header, Tabs & Editor bindings
  document.getElementById('btnRatio916').onclick = () => setAspect('9:16');
  document.getElementById('btnRatio169').onclick = () => setAspect('16:9');
  document.getElementById('selMapTheme').onchange = (e) => { state.project.mapTheme = e.target.value; globeCtrl?.setTheme(e.target.value);$id('docSource').disabled=e.target.value!=='mkm_satellite'; };
  const bindTog = (id, key, onChange) => {
    const el = document.getElementById(id);
    el.onclick = () => {
      state.project[key] = !state.project[key];
      applyToggleStyle(id, state.project[key]);
      if (onChange) onChange(state.project[key]);
    };
  };
  bindTog('btnToggleCaptions', 'showCaptions');
  bindTog('btnToggleHud', 'showTopHud');
  bindTog('btnToggleSafe', 'showSafeZone');
  bindTog('btnToggleBgm', 'bgmEnabled', () => audioEng.setBgm(state.isPlaying));
  document.getElementById('btnToggleSfx').onclick = (e) => { state.project.sfxEnabled = !state.project.sfxEnabled; e.target.textContent = state.project.sfxEnabled ? 'SFX ON' : 'SFX OFF'; };

  document.getElementById('tabBtnDirector').onclick = () => {
    document.getElementById('panelDirector').classList.remove('hidden');
    document.getElementById('panelEditor').classList.add('hidden');
    document.getElementById('tabBtnDirector').className = 'py-3 border-b-2 border-amber-500 text-amber-300 bg-slate-900/50 transition';
    document.getElementById('tabBtnEditor').className = 'py-3 border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition';
  };
  document.getElementById('tabBtnEditor').onclick = () => {
    document.getElementById('panelDirector').classList.add('hidden');
    document.getElementById('panelEditor').classList.remove('hidden');
    document.getElementById('tabBtnEditor').className = 'py-3 border-b-2 border-amber-500 text-amber-300 bg-slate-900/50 transition';
    document.getElementById('tabBtnDirector').className = 'py-3 border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition';
    syncEditor();
  };

  document.getElementById('edTitle').oninput = (e) => { const s = state.project.scenes[state.activeSceneIdx]; if (!s) return; s.title = e.target.value;if(isDoc()){s.customHeader=true;arrangeVisual(s);} renderTimeline(); renderScriptList(); };
  document.getElementById('edYear').oninput = (e) => { const s = state.project.scenes[state.activeSceneIdx]; if (s) s.year = e.target.value; };
  document.getElementById('edDuration').oninput = (e) => { const s = state.project.scenes[state.activeSceneIdx]; if (!s) return; s.duration = Math.max(1.5, Number(e.target.value) || 4); s.wordTimings = null;if(isDoc()){planArt(s);showArtControls(s);} rebuildSfxCache(); renderTimeline(); };
  document.getElementById('edNarration').oninput = (e) => { const s = state.project.scenes[state.activeSceneIdx]; if (!s) return; s.narration = e.target.value; s.wordTimings = null;delete s.measure;delete s.link;delete s.plan?.visual;s.effect='';s.timingEstimated=false;
    if(isDoc()){s.measure=readMeasure(s);if(s.water)s.effect=selectMotion(s,waterByName.get(s.water)?.type==='lake');}if(isDoc()){planArt(s);showArtControls(s);rebuildSfxCache();renderTimeline();} renderScriptList(); };
  document.getElementById('edCamMotion').onchange = (e) => { const s = state.project.scenes[state.activeSceneIdx]; if(s){s.cameraMotion=e.target.value;delete s.docPush;syncEditor();} };
  document.getElementById('btnLockCam').onclick = () => {
    const sc = state.project.scenes[state.activeSceneIdx];
    if (!sc || !globeCtrl) return;
    sc.camera = state.manualCam ? { ...state.manualCam } : globeCtrl.getCurrentCamera();
    state.manualExplore = false;
    state.manualCam = null;
    if(isDoc()){currentShot().cameraPinned=true;arrangeVisual(currentShot());previewPose();}
    syncEditor();
    showToast('Posisi kamera 3D berhasil dikunci ke scene ini!');
  };
  const addHl = (flagFill) => {
    const s = state.project.scenes[state.activeSceneIdx], iso = document.getElementById('selCountryIso').value;
    if (!s) return;
    if (!Array.isArray(s.highlights)) s.highlights = [];
    if (!s.highlights.some((h) => h.iso === iso)) {
      if(isDoc()){s.highlights.push({iso,color:geoPalette[s.highlights.length%5],flagFill,pin:flagFill,opacity:.76,delay:s.highlights.length*.45});getFlagBitmap(iso);rebuildSfxCache();}else s.highlights.push({ iso, color: flagFill ? '#dc2626' : '#10b981', flagFill, opacity: flagFill ? 0.68 : 0.52 });
      syncEditor();
    }
  };
  document.getElementById('btnAddFlagHl').onclick = () => addHl(true);
  document.getElementById('btnAddColorHl').onclick = () => addHl(false);

  document.getElementById('btnPlayPause').onclick = () => setPlaying(!state.isPlaying);
  document.getElementById('btnRewind').onclick = () => seekTo(0);
  const scrubber = document.getElementById('scrubber');
  scrubber.oninput = (e) => seekTo((Number(e.target.value) / 1000) * getTotalDuration(), false);
  scrubber.onchange = (e) => seekTo((Number(e.target.value) / 1000) * getTotalDuration(), true);
  document.getElementById('btnExportVideo').onclick = ()=> (isDoc()&&state.project.fps!=='live'&&!state.isRecording)?preciseExport():toggleExportRecording();

  document.getElementById('btnResetDemo').onclick = () => {
    setPlaying(false);
    audioEng.clearVoice();
    document.getElementById('voiceBadge').textContent = '';
    state.project = createDemoProject();
    state.activeSceneIdx = 0;
    syncAllUiFromProject();
    seekTo(1.8);
    showToast('Demo MKM Things di-reset!');
  };
  document.getElementById('btnAddMapScene').onclick = () => {
    const p = state.project.scenes[state.project.scenes.length - 1];
    state.project.scenes.push({
      id: `sc-${Date.now()}`, title: 'Babak Peta 3D Baru', year: p?.year || '2026', duration: 5,
      narration: 'Dari titik strategis ini, perubahan geopolitik mulai terlihat jelas.',
      cameraMotion: 'tactical_drift', camera: p ? { ...p.camera } : { lat: 20, lon: 105, zoom: 3.2, pitch: 28, bearing: 0 },
      highlights: [], assets: []
    });
    if(isDoc()){setPlaying(false);state.activeSceneIdx=state.project.scenes.length-1;const s=currentShot();s.title='Adegan '+state.project.scenes.length;s.year='';s.narration='';planArt(s);seekTo(getSceneStartTime(state.activeSceneIdx)+1.3);$id('tabBtnEditor').click();}
    rebuildSfxCache();
    renderTimeline();
    renderScriptList();
  };
  document.getElementById('btnDelScene').onclick = () => {
    if (state.project.scenes.length <= 1) return showToast('Minimal harus ada 1 scene.');
    state.project.scenes.splice(state.activeSceneIdx, 1);
    state.activeSceneIdx = Math.max(0, Math.min(state.activeSceneIdx, state.project.scenes.length - 1));
    rebuildSfxCache();
    seekTo(getSceneStartTime(state.activeSceneIdx) + 0.1);
    renderTimeline();
    renderScriptList();
    syncEditor();
  };

  document.getElementById('btnSaveJson').onclick = () => {
    const b = new Blob([JSON.stringify(state.project)], { type: 'application/json' });
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = `${(state.project.title || 'geostory-mkm').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
    showToast(state.project.voiceData?'Proyek dan audio narasi tersimpan.':'Proyek tersimpan.');
  };
  document.getElementById('inputLoadJson').onchange = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(r.result);
        if (p && Array.isArray(p.scenes) && p.scenes.length) {
          p.scenes.forEach((sc) => {
            sc.camera??={lat:0,lon:0,zoom:3,pitch:0,bearing:0};sc.highlights??=[];sc.assets??=[];
            if(p.look==='doc'){sc.camera={...docPose(sc)};if(sc.illustration||sc.artMode||p.directorVersion>=2)planArt(sc,p);return;}
            if (sc?.camera) {
              sc.camera.bearing = 0;
              sc.camera.pitch = Math.max(6, Math.min(34, Number(sc.camera.pitch) || 22));
            }
          });
          setPlaying(false);
          removeVoice();if(p.voiceData&&!/^data:(audio\/[\w.+-]+|application\/octet-stream)?;base64,/i.test(p.voiceData))delete p.voiceData;
          state.project = p;
          state.activeSceneIdx = 0;
          syncAllUiFromProject();
          loadVoice();
          seekTo(0.2);
          showToast('Proyek berhasil dimuat!');
        } else {
          showToast('File JSON tidak berisi daftar scene.');
        }
      } catch {
        showToast('JSON tidak valid.');
      }
    };
    r.readAsText(f);
  };

  const modal=$id('settingsModal');
  const keyField=$id('inpApiKey'),modelStatus=$id('modelStatus'),checkButton=$id('checkModels');
  const textField=$id('inpTextModel'),speechField=$id('inpTtsModel');
  function setModelChoices(catalog,txt,speech){
    for(const [field,type,picked] of [[textField,'text',txt],[speechField,'tts',speech]]){
      const choice=modelSetting(picked,type);
      // [Adaptasi Canvas CDN] Default aktif selalu muncul sebagai pilihan,
      // sebelum dan sesudah Cek model.
      const base=catalog?catalog[type].filter(m=>!catalog.missing.has(m)):[];
      const ids=[...new Set([...(gemDefaults[type]||[]),...base,...(choice==='auto'?[]:[choice])])];
      const auto=catalog?autoGemModels(catalog,type)[0]:(gemDefaults[type]||[])[0];
      field.replaceChildren(new Option(auto?'Otomatis · '+auto:'Otomatis','auto'));
      for(const id of ids)field.add(new Option(id,id));
      field.value=ids.includes(choice)?choice:'auto';
    }
    modelStatus.textContent=catalog?
      catalog.text.length+' model teks dan '+catalog.tts.length+' model suara terdaftar. Izin dan kuota diperiksa saat digunakan.':
      'Otomatis memilih model saat permintaan pertama. Cek model untuk memilih sendiri.';
  }
  function openSettingsModal(){
    keyField.value=apiSettings.geminiApiKey;
    $id('inpTtsVoice').value=apiSettings.ttsVoice;
    const cache=gemCache?.key===getActiveApiKey()&&gemCache.expires>Date.now()?gemCache:null;
    setModelChoices(cache,apiSettings.textModel,apiSettings.ttsModel);
    modal.classList.remove('hidden');
  }
  keyField.oninput=()=>{gemCache=null;setModelChoices(null,'auto','auto');};
  checkButton.onclick=async()=>{
    const key=keyField.value.trim()||apiKey;
    // [Adaptasi Canvas CDN] Cek model boleh tanpa user key (pola ?key= Canvas).
    checkButton.disabled=true;modelStatus.textContent='Memeriksa daftar model Google…';
    try{
      const catalog=await listGemini(key,true);
      if((keyField.value.trim()||apiKey)!==key)return;
      setModelChoices(catalog,textField.value,speechField.value);
      if(!catalog.text.length)modelStatus.textContent='Tidak ada model teks yang sesuai dalam daftar Google. Periksa izin proyek.';
    }catch(e){
      if((keyField.value.trim()||apiKey)===key)modelStatus.textContent=e.message;
    }finally{checkButton.disabled=false;}
  };
  $id('btnOpenSettings').onclick=openSettingsModal;
  $id('btnCloseSettings').onclick=()=>modal.classList.add('hidden');
  modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.add('hidden');});
  $id('btnSaveSettings').onclick=()=>{
    apiSettings.geminiApiKey=keyField.value.trim();
    apiSettings.textModel=modelSetting(textField.value,'text');
    apiSettings.ttsModel=modelSetting(speechField.value,'tts');
    apiSettings.ttsVoice=$id('inpTtsVoice').value;
    if(gemCache?.key!==getActiveApiKey())gemCache=null;
    modal.classList.add('hidden');
    try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(apiSettings));showToast('Pengaturan Gemini disimpan.');}
    catch{showToast('Pengaturan berlaku untuk sesi ini. Browser memblokir penyimpanan.');}
  };





















  // Keyboard shortcuts (Space: play/pause, Left/Right: step 1s, Esc: close modal)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) { modal.classList.add('hidden'); return; }
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.code === 'Space'&&!e.repeat&&!state.isRecording&&!/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); setPlaying(!state.isPlaying); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); seekTo(state.playTime - 1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); seekTo(state.playTime + 1); }
  });

  // AI Auto-Director Buttons
  document.getElementById('btnGenIdeas').onclick = async () => {
    const key = getCanvasOrUserKey();
    const topic = document.getElementById('inputTopic').value.trim();
    if (!topic) return showToast('Masukkan topik dulu.');
    setAiBusy(true);
    logEl.textContent='Meminta tiga sudut cerita dari Gemini…';
    try {
      const d = await callGeminiJSON('Topik dari pengguna '+JSON.stringify(topic)+'. Buat tepat 3 ide dokumenter singkat Indonesia, spesifik dan berbeda. Pilih pertanyaan yang dapat dijawab melalui letak, proses, perbandingan, perjalanan, sejarah atau dampak sesuai topik. Setiap ide harus dapat digambarkan dengan contoh konkret. Jaga nama topik. Hindari sensasi, rahasia palsu, konspirasi, klaim mutlak, dan fakta atau angka rekaan. Hindari mengaitkan topik dengan konflik atau jalur pelayaran jika tidak relevan. Hasil JSON {"ideas":[{"title":"Judul informatif","hook":"Pertanyaan natural","angle":"Pertanyaan inti beserta arah jawaban","visualStyleHint":"Dua adegan visual yang konkret"}]}',key);
      state.ideas = Array.isArray(d?.ideas) ? d.ideas.filter(a=>typeof a?.title==='string'&&typeof a.hook==='string').slice(0,3) : [];
      if(!state.ideas.length)throw Error('Gemini tidak mengembalikan ide yang bisa dipilih. Coba lagi.');
      state.selectedIdeaIdx = 0;
      const box = document.getElementById('ideasContainer');
      box.innerHTML = state.ideas.map((id, i) => `<button type="button" data-i="${i}" class="w-full text-left rounded-lg p-2 border ${i === 0 ? 'bg-amber-500/15 border-amber-500/60' : 'bg-slate-900 border-slate-800'}"><div class="font-bold text-white">${escHtml(id.title)}</div><div class="text-[10.5px] text-slate-400 mt-0.5">${escHtml(id.hook)}</div></button>`).join('');
      box.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          state.selectedIdeaIdx = Number(b.dataset.i);
          box.querySelectorAll('button').forEach((x, xi) => { x.className = `w-full text-left rounded-lg p-2 border ${xi === state.selectedIdeaIdx ? 'bg-amber-500/15 border-amber-500/60' : 'bg-slate-900 border-slate-800'}`; });
        };
      });
      logEl.textContent = `✓ ${state.ideas.length} ide siap dipilih! Lanjut Langkah 2.`;
    } catch (e) { logEl.textContent = 'Error: ' + e.message; showToast(e.message); }
    finally { setAiBusy(false); }
  };

  async function runGenScript(key) {
    const topic = document.getElementById('inputTopic').value.trim(), idea = state.ideas[state.selectedIdeaIdx];
    if (!topic) throw new Error('Masukkan topik dulu.');
    logEl.textContent = isDoc()?'Menyusun cerita peta sekitar 37 detik…':'Stage 1: Menyusun 9–11 scene dokumenter storytelling padat & dinamis 100% Peta 3D...';
    const d = await callGeminiJSON(isDoc()?docScriptBrief(topic,idea):`Kamu Sutradara & Penulis Naskah Dokumenter Peta 3D Edukatif (gaya storytelling seperti RealLifeLore, Johnny Harris, Kok Bisa, dan @mkmthings). Topik: "${topic}". ${idea ? `Judul: "${idea.title}". Hook: "${idea.hook}".` : ''} Format: ${state.project.aspect}.
ATURAN STORYTELLING EDUKATIF (WAJIB):
- Buat 9 sampai 11 scene yang PADAT, CEPAT, dan KAYA AKSI VISUAL (total durasi sekitar **65 hingga 85 detik**)! Tiap scene berisi **18–26 kata Bahasa Indonesia** dengan durasi **6.0–7.8 detik** agar tempo visual selalu hidup dan tidak ada detik kosong yang membosankan.
- Isi field "year" dengan TAHUN / ERA AKURAT sesuai konteks adegan (misal "1292", "1405", "1511", "500 SM", atau "2026").
- GAYA BAHASA: Bercerita layaknya narator dokumenter yang cerdas, akrab, dan SANGAT SPASIAL/VISUAL—sebutkan nama kota/selat/pelabuhan/wilayah nyata agar langsung bisa digambarkan dengan jalur, kapal, panah, atau blokade di atas peta!
- ANDA EDITOR ADEGAN: edit tiap scene selengkap editor manusia — ilustrasi, kamera, teks layar, bendera negara terlibat, zona, rute, angka, penanda — terikat cue narasi, tepat konteks, TANPA batas jumlah maksimum (tiap jenis boleh lebih dari 1 asal tepat). Sertakan field "edit" per scene {camera:{intent,focus,zoom},texts:[{text,cue}],flags:[nama negara],zone,route,numbers:[{value,cue}],markers:[{label,cue}]}. Minimal 4 elemen aktif dan 2 ilustrasi hanyalah lantai.\n- ATURAN ILUSTRASI BENDA (WAJIB): setiap scene wajib punya field "illustrations" berisi minimal 2 ilustrasi benda nyata dari katalog studio (id persis, misalnya cargo_ship, oil_tanker, warship_modern, airliner, fighter_jet, helicopter, freight_train, pic:oil_barrel, pic:anchor_port, pic:factory, pic:volcano, pic:gs_city, pic:handshake), masing-masing {id,cue,mode,slot,untilCue,impactCue} dengan cue kutipan persis dari narration. Judul/subtitle/inset/zona/rute bukan ilustrasi. [] dilarang.\n- ATURAN ELEMEN AKTIF (WAJIB): setiap scene wajib punya minimal 4 elemen aktif yang terlihat dan bergerak/berubah selama scene, terikat kalimat narasi (aset bergerak, rute tergambar, zona berdenyut, penanda berdenyut, angka raksasa, judul adegan, inset peta, panah aliran, bidang negara menyala, subtitle karaoke). Kamera bergerak dan elemen statis tidak dihitung. Sertakan field "elements" per scene: minimal 4 entri {kind,label,cue,motion}, minimal 2 di antaranya elemen isi (asset/route/zone/marker/number/flow/country). Scene di bawah 4 elemen aktif tidak diterima.
- WAJIB pakai jembatan kalimat (narrative bridge) antar-scene ("Namun...", "Akibatnya...", "Di titik inilah...", "Sebagai balasan...", "Masalahnya tidak berhenti di situ...") serta minimal **4–5 angka/fakta konkret**.
- STRUKTUR MINI-DOKUMENTER (9–11 SCENE):
  * Scene 1 (Hook Kontras/Misteri): Buka dengan paradoks tajam yang langsung melibatkan peta (misal jaringan dagang vs ancaman besar).
  * Scene 2–3 (Logika Geografi & Chokepoint): Jelaskan kenapa posisi selat/pelabuhan/wilayah itu krusial di atas peta.
  * Scene 4–7 (Manuver, Aliansi, Jalur & Benturan Kekuatan): Uraikan pergerakan dari titik A -> B -> C -> Z (ekspansi, jalur komoditas, aliansi pertahanan, titik balik).
  * Scene 8–9 (Efek Domino & Transformasi Global): Tunjukkan penyebaran dampak ke wilayah/benua lain.
  * Scene 10–11 (Kesimpulan & Pertanyaan Reflektif): Pelajaran besar & pemantik diskusi.
- SISTEM TITIK WAYPOINT (A, B, C ... Z) — WAJIB:
  * Buat daftar "waypoints" lengkap (minimal 6–10 lokasi spesifik: pelabuhan, selat, kota bersejarah/modern, laut, pangkalan) lengkap dengan "id", "name", "kind" ("city"|"base"|"strait"|"port"|"sea"|"lake"|"country"), dan koordinat "lat","lon" akurat!
  * Setiap scene WAJIB menyertakan "focusPlace" dan deskripsi "visualMetaphor" yang sesuai isi narasi: jika narasi fokus pada SATU tempat/wilayah (kondisi lokal, sejarah tempat, sumber daya, benteng, penduduk, fenomena setempat), gambarkan fokus titik (sorotan wilayah, radius pengaruh, ikon 3D, statistik — TANPA panah rute!); sebutkan arah panah/jalur A->B HANYA jika narasi benar-benar membahas pergerakan/pengiriman/serangan antar dua tempat.
  * PENTING SKALA ZOOM 9:16: Gunakan "zoom" DEKAT antara **4.0 sampai 5.6** saat membahas kota/selat/wilayah (misal Sarajevo, Selat Malaka, Samudera Pasai) agar peta memenuhi layar penuh dan TIDAK mengecil seperti kelereng! Zoom 3.1–3.7 hanya untuk pemandangan lintas kawasan luas.
Output JSON: {"waypoints":[{"id":"A","name":"Samudera Pasai","kind":"port","lat":5.15,"lon":97.14},{"id":"B","name":"Selat Malaka","kind":"strait","lat":2.19,"lon":102.25},{"id":"C","name":"Gujarat","kind":"port","lat":21.65,"lon":72.15},{"id":"D","name":"Pelabuhan Quanzhou","kind":"port","lat":24.87,"lon":118.67}],"scenes":[{"title":"Judul 2-4 kata","year":"1292","duration":7.2,"focusPlace":"B","narration":"Narasi storytelling edukatif 18-26 kata yang padat, mengalir, dan menyebutkan pergerakan/hubungan ruang di peta...","visualMetaphor":"Jalur dagang emas dari C ke A-B serta panah invasi merah dari D yang tertahan di perairan Nusantara","illustrations":[{"id":"cargo_ship","cue":"kapal dagang","mode":"bersama","slot":"bawah","untilCue":"","impactCue":""},{"id":"pic:anchor_port","cue":"pelabuhan","mode":"bersama","slot":"atas","untilCue":"","impactCue":""}],"cameraMotion":"orbital_dive"|"zoom_in_dramatic"|"zoom_out_reveal"|"tactical_drift"|"theater_pullback"|"follow_route"|"closing_fade","camera":{"lat":3.8,"lon":101.5,"zoom":4.1,"pitch":22,"bearing":0}}]}`, key);
    if (!d?.scenes?.length) throw new Error('Naskah kosong.');
    if(isDoc()){acceptDocScript(d,topic,idea);return;}
    removeVoice();state.project.title=idea?.title||d.title||topic;if(isDoc()&&state.project.source==='local'){state.project.source='archive';$id('docSource').value='archive';}
    state.project.topic = topic;
    registerProjectWaypoints(d.waypoints);
    state.project.scenes = d.scenes.map((s, i) => {
      const fpRaw = String(s.focusPlace || s.focusPoint || '').trim();
      const fpMeta = fpRaw ? resolvePlaceMeta(fpRaw) : null;
      const fp = fpMeta?.name || fpRaw;
      const fCoord = fp ? resolvePlaceCoord(fp) : null;
      const lat = Number.isFinite(Number(s.camera?.lat)) ? Number(s.camera.lat) : (fCoord ? fCoord[0] : 20);
      const lon = Number.isFinite(Number(s.camera?.lon)) ? Number(s.camera.lon) : (fCoord ? fCoord[1] : 105);
      return {
        id: `sc-${Date.now()}-${i}`, title: s.title || `Babak ${i + 1}`, year: String(s.year || '2026'), duration: Math.max(3, Number(s.duration) || 5.0),
        focusPlace: fp,
        narration: String(s.narration || ''), visualMetaphor: s.visualMetaphor || '',
        cameraMotion: s.cameraMotion || (i === 0 ? 'orbital_dive' : (i === d.scenes.length - 1 ? 'closing_fade' : 'tactical_drift')),
        camera: { lat, lon, zoom: Number(s.camera?.zoom) || 3.2, pitch: Math.max(8, Math.min(32, Number(s.camera?.pitch) || 22)), bearing: 0 },
        highlights: [], assets: [], plan:{art:illustrationInstructions(s.illustrations,String(s.narration||'')),edit:editPlan(s.edit),elements:elementPlan(s.elements,String(s.narration||''))}
      };
    });
    state.activeSceneIdx = 0;
    for(const sc of state.project.scenes)planArt(sc,state.project);
    rebuildSfxCache();
    seekTo(0.1); renderScriptList(); renderTimeline(); syncEditor();
    logEl.textContent = `✓ ${state.project.scenes.length} scene tersusun!`;
  }

  async function audioBufferToCompactWavBase64(buf, targetSr = 16000) {
    const len = Math.max(1, Math.ceil(buf.duration * targetSr));
    const off = new OfflineAudioContext(1, len, targetSr);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const rendered = await off.startRendering();
    const pcm = rendered.getChannelData(0);
    const ab = new ArrayBuffer(44 + pcm.length * 2), dv = new DataView(ab);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); ws(8, 'WAVE');
    ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, targetSr, true); dv.setUint32(28, targetSr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    ws(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) {
      const v = Math.max(-1, Math.min(1, pcm[i]));
      dv.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    const bytes = new Uint8Array(ab);
    let bin = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < bytes.length; i += CHUNK) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    return btoa(bin);
  }













































  // Analisa audio voiceover utuh menggunakan Gemini Audio agar scene terpisah akurat + transkrip & timing per kata
  async function analyzeAudioIntoScenesAndWords(buf, key) {
    // Selalu jalankan DSP alignment instan lebih dulu sebagai baseline aman
    alignVoiceDsp(buf);
    state.project.scenes.forEach((sc) => { sc.wordTimings = getSceneWordTimings(sc); sc.audioAnalyzed = false; });

    const tot = +buf.duration.toFixed(2);
    if (tot > 180) return false; // jaga ukuran payload audio
    try {
      logEl.textContent = `Menganalisa audio utuh (${tot}d) untuk pemisahan scene & timing per kata...`;
      const wavB64 = await audioBufferToCompactWavBase64(buf, 16000);
      const existing = (state.project.scenes || []).map((s, i) => ({ index: i, title: s.title, narration: s.narration }));
      const prompt = existing.length
        ? `Dengarkan audio voiceover Bahasa Indonesia berdurasi ${tot} detik ini dengan teliti.
Naskah referensi (${existing.length} scene): ${JSON.stringify(existing)}
Tugasmu:
1. Tentukan waktu mulai (startSec) dan waktu selesai (endSec) yang tepat untuk tiap scene di dalam audio utuh (scene pertama mulai 0, scene terakhir berakhir ${tot}, saling sambung tanpa celah).
2. Buat transkrip PER KATA lengkap dengan timestamp (s = detik mulai kata relatif terhadap awal scene itu, e = detik selesai kata relatif terhadap awal scene itu) sesuai ucapan asli di audio!
Output JSON ketat: {"scenes":[{"index":0,"startSec":0,"endSec":6.4,"narration":"teks lengkap scene","words":[{"w":"Kata","s":0.1,"e":0.45}]}]}`
        : `Dengarkan audio voiceover Bahasa Indonesia berdurasi ${tot} detik ini.
Pisahkan audio menjadi 5–10 scene dokumenter yang natural sesuai jeda kalimat/topik, lalu buat transkrip PER KATA lengkap dengan timestamp relatif terhadap awal tiap scene!
Output JSON ketat: {"scenes":[{"title":"Judul 2-4 kata","year":"2026","startSec":0,"endSec":6.5,"narration":"teks scene","words":[{"w":"Kata","s":0.1,"e":0.45}]}]}`;

      const parsed = await callGeminiJSON(prompt,key,wavB64);












      const aiScenes = parsed?.scenes;
      if (!Array.isArray(aiScenes) || !aiScenes.length) return false;

      if (existing.length && aiScenes.length === state.project.scenes.length) {
        if(isDoc()&&aiScenes.some((a,i)=>{
          const n=state.project.scenes[i].narration.trim().split(/\s+/).filter(Boolean).length;
          if(!Array.isArray(a.words)||a.words.length<Math.max(1,n*.65)||a.words.length>n*1.55+1)return true;
          if(i<aiScenes.length-1&&(!(Number(a.endSec)>Number(aiScenes[i-1]?.endSec||0))||a.endSec>=tot))return true;
          return a.words.some(w=>!Number.isFinite(Number(w.s??w.start))||!Number.isFinite(Number(w.e??w.end)));
        }))return false;
        let prevEnd = 0;
        aiScenes.forEach((as, i) => {
          const sc = state.project.scenes[i];
          const s0 = i === 0 ? 0 : prevEnd;
          const s1 = i === aiScenes.length - 1 ? tot : Math.max(s0 + 1.5, Math.min(tot - 1.0, Number(as.endSec) || (s0 + sc.duration)));
          const dur = +(s1 - s0).toFixed(2);
          sc.duration = Math.max(1.5, dur);
          prevEnd = s1;
          if (!isDoc() && typeof as.narration === 'string' && as.narration.trim().length > 4) sc.narration = as.narration.trim();
          if (Array.isArray(as.words) && as.words.length) {
            let lastT = 0;
            sc.wordTimings = as.words.map((w) => {
              const word = String(w.w ?? w.word ?? '').trim();
              let s = Number(w.s ?? w.start ?? lastT);
              if (s > dur + 0.5 && s >= s0) s = s - s0; // handle absolute vs relative timestamps
              s = Math.max(lastT, Math.min(dur - 0.08, s));
              let e = Number(w.e ?? w.end ?? (s + 0.25));
              if (e > dur + 0.5 && e >= s0) e = e - s0;
              e = Math.max(s + 0.06, Math.min(dur, e));
              lastT = s;
              return word ? { word, start: +s.toFixed(2), end: +e.toFixed(2) } : null;
            }).filter(Boolean);
            sc.audioAnalyzed = true;
            sc.timingEstimated=false;getSceneWordTimings(sc);
          } else {
            sc.wordTimings=null;
            sc.wordTimings = getSceneWordTimings(sc);
          }
          if (!isDoc() && sc.assets?.length) autoChoreographScene(sc, true);
        });
      } else if (!existing.length) {
        let prevEnd = 0;
        state.project.scenes = aiScenes.map((as, i) => {
          const s0 = i === 0 ? 0 : prevEnd;
          const s1 = i === aiScenes.length - 1 ? tot : Math.max(s0 + 1.5, Math.min(tot - 1.0, Number(as.endSec) || (s0 + 6)));
          const dur = +(s1 - s0).toFixed(2);
          prevEnd = s1;
          const sc = {
            id: `sc-${Date.now()}-${i}`, title: as.title || `Babak ${i + 1}`, year: String(as.year || '2026'),
            duration: Math.max(1.5, dur), focusPlace: as.focusPlace || '', narration: String(as.narration || '').trim(),
            visualMetaphor: '', cameraMotion: i === 0 ? 'orbital_dive' : 'tactical_drift',
            camera: { lat: -2.5, lon: 118, zoom: 4.2, pitch: 22, bearing: 0 }, highlights: [], assets: [],
            audioAnalyzed: true,
          };
          if (Array.isArray(as.words) && as.words.length) {
            let lastT = 0;
            sc.wordTimings = as.words.map((w) => {
              const word = String(w.w ?? w.word ?? '').trim();
              let s = Number(w.s ?? w.start ?? lastT);
              if (s > dur + 0.5 && s >= s0) s = s - s0;
              s = Math.max(lastT, Math.min(dur - 0.08, s));
              let e = Number(w.e ?? w.end ?? (s + 0.25));
              if (e > dur + 0.5 && e >= s0) e = e - s0;
              e = Math.max(s + 0.06, Math.min(dur, e));
              lastT = s;
              return word ? { word, start: +s.toFixed(2), end: +e.toFixed(2) } : null;
            }).filter(Boolean);
          } else {
            sc.wordTimings = getSceneWordTimings(sc);
          }
          return sc;
        });
      }else return false;
      if(isDoc()&&!existing.length)composeStory(state.project);
      rebuildSfxCache();
      return true;
    } catch (e) {
      console.warn('Analisa audio Gemini fallback ke DSP:', e);
      return false;
    }
  }

  async function runGenVoice(key) {
    const scs = state.project.scenes || [];
    const fullTxt = scs.map((s) => (s.narration || '').replace(/[*_`#]+/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n');
    if (!fullTxt) throw new Error('Naskah narasi masih kosong.');
    logEl.textContent = `Membuat voiceover utuh 1x generate (${apiSettings.ttsVoice || 'Puck'})...`;
    const inlineData = await synthesizeFullVoiceTts(fullTxt, key);
    const mime = inlineData.mimeType || (inlineData.data.startsWith('UklGR')?'audio/wav':'audio/L16;rate=24000');
    const blob = mime.toLowerCase().includes('l16') || mime.toLowerCase().includes('pcm')
      ? pcm16ToWav(inlineData.data, parseInt((mime.match(/rate=(\d+)/i) || [])[1] || '24000', 10))
      : new Blob([Uint8Array.from(atob(inlineData.data), (c) => c.charCodeAt(0))], { type: mime });
    const buf = await audioEng.decodeVoice(blob);
    alignVoiceDsp(buf);
    state.project.scenes.forEach((sc) => { sc.wordTimings = getSceneWordTimings(sc); sc.audioAnalyzed = false; });
    renderScriptList(); renderTimeline(); syncEditor();
    document.getElementById('voiceBadge').textContent = `✓ ${buf.duration.toFixed(1)}s`;
    let synced = false;
    if (document.getElementById('chkAutoWhisper')?.checked) {
      synced = await syncWhisperTimings(buf);
    }
    if (!synced) {
      const aiAnalyzed = await analyzeAudioIntoScenesAndWords(buf, key);
      renderScriptList(); renderTimeline(); syncEditor();
      logEl.textContent = aiAnalyzed
        ? `✓ Voiceover utuh (${buf.duration.toFixed(1)}d) selesai & terpisah ke ${state.project.scenes.length} scene!`
        : `✓ Voiceover utuh (${buf.duration.toFixed(1)}d) selesai & tersinkronisasi DSP ke ${state.project.scenes.length} scene!`;
    }
    retimeEffects();
  }

  async function runBuildSingleScene(sceneIdx, key, { autoFocus = true } = {}) {
    if(isDoc()){rebuildDocShots(sceneIdx);return;}
    const scs = state.project.scenes || [];
    const t = scs[sceneIdx];
    if (!t) throw new Error('Scene tidak ditemukan.');
    const picKeys = PICTOGRAM_LIST.map((x) => x[0]).join(', ');
    const wpEntries = Object.values(state.project.waypoints || {}).filter((v, i, arr) => v?.id && arr.findIndex((x) => x.id === v.id) === i);
    const wpSummary = wpEntries.length ? wpEntries.map((w) => `${w.id}=${w.name} (${w.kind}, ${w.lat},${w.lon})`).join(' | ') : 'Gunakan nama kota/selat/pelabuhan/laut/pangkalan spesifik';
    const prevSc = sceneIdx > 0 ? scs[sceneIdx - 1] : null;
    const nextSc = sceneIdx < scs.length - 1 ? scs[sceneIdx + 1] : null;
    const wordTimings = getSceneWordTimings(t);
    const pl = {
      index: sceneIdx, totalScenes: scs.length,
      title: t.title, year: t.year, focusPlace: t.focusPlace || '',
      camera: t.camera, duration: t.duration, cameraMotion: t.cameraMotion,
      visualMetaphor: t.visualMetaphor || '', narration: t.narration,
      wordTimings: wordTimings.map((w) => ({ word: w.word, start: w.start, end: w.end })),
      prevSceneSummary: prevSc ? `${prevSc.title} (${prevSc.focusPlace || ''})` : 'Awal video (Scene pembuka)',
      nextSceneSummary: nextSc ? `${nextSc.title} (${nextSc.focusPlace || ''})` : 'Akhir video (Scene penutup)',
    };
    logEl.textContent = `Membangun koreografi kreatif maksimal khusus Scene ${sceneIdx + 1}/${scs.length}: "${t.title}"...`;
    const data = await callGeminiJSON(`Kamu Motion Graphics Director kelas dunia (gaya @mkmthings, Johnny Harris, RealLifeLore — 100% PETA 3D KONTINU).
TUGAS KHUSUS: Fokus 100% merancang koreografi & animasi Peta 3D yang SANGAT KAYA, SINEMATIK, dan PRESISI hanya untuk SATU scene ini (Scene ${sceneIdx + 1} dari ${scs.length}, topik: "${state.project.title || state.project.topic || ''}").
WAJIB ikuti NAMA FIELD JSON PERSIS seperti contoh di bawah!
PRINSIP EKSPLORASI BEBAS & VISUAL LITERAL PER KATA:
1. TERJEMAHKAN SETIAP KLAUSA & KATA NARASI SECARA LITERAL (TEPAT DI DETIK KATA DIUCAPKAN!):
   - Baca "wordTimings" dari kata pertama sampai kata terakhir! Setiap kata tempat, objek, atau kejadian konkret WAJIB divisualisasikan secara LITERAL tepat pada "triggerWord" tersebut:
     * Menyebut LOKASI / LAUT / SELAT / NEGARA (mis. "Teluk Persia", "Selat Hormuz", "Laut Merah", "Maluku") -> WAJIB munculkan "map_label" + "tactical_effect" ("spotlight") atau "range_ring" TEPAT di koordinat tempat itu dengan "triggerWord" nama tempatnya!
     * Menyebut KAPAL TERJEBAK / ANTRE / MACET / MENUMPUK -> WAJIB pakai {"type":"ship_jam","place":"Selat Hormuz","count":9,"unit":"oil_tanker","label":"KAPAL TERJEBAK","triggerWord":"terjebak"} (menampilkan banyak kapal bertumpuk nyata di laut!).
     * Menyebut KAPAL / KILANG / TARGET DIBOM / DISERANG / MELEDAK / DIHANTAM -> WAJIB pakai {"type":"strike_event","place":"Teluk Persia","targetUnit":"oil_tanker","label":"KAPAL DIBOM","triggerWord":"dibom"} (menampilkan target kapal yang dihantam bom/rudal lalu meledak & terbakar berasap!).
     * Menyebut pergerakan nyata dari A ke B -> pakai "unit_move", "glowing_pipeline", atau "tapered_arrow" dari asal ke tujuan.
     * Menyebut data/angka/harga/krisis -> pakai "callout_stat", "hud_line_chart", "threat_meter", atau "versus_card".
   - VARIASI UKURAN VISUAL ("scale"): JANGAN buat semua ikon berukuran sama kecil! Variasikan "scale" secara dramatis agar ada hierarki visual: pakai "scale": 1.4–1.75 untuk objek/ikon utama (hero centerpiece), "scale": 1.05–1.25 untuk subjek menengah, dan "scale": 0.8–0.95 untuk detail pendukung.
   - BEBAS BEREKSPLORASI TANPA BATAS JUMLAH ASET: gunakan kombinasi sekaya mungkin dari seluruh jenis aset ("ship_jam", "strike_event", "pictogram" 3D, "tactical_effect", "range_ring", "population_cluster", "map_label", "callout_stat", "hud_line_chart", "versus_card", "threat_meter", "news_badge", "editorial_stamp", "border_trace", "land_flood", "glowing_pipeline", "tapered_arrow", "unit_move", "nato_unit")!
   - Jika narasi fokus pada SATU titik/wilayah (kondisi lokal, sejarah tempat, benteng, sumber daya, fenomena setempat), tidak perlu memaksa panah rute A→B — eksplorasi aset fokus-titik yang ekspresif di wilayah tersebut.
   - Jika narasi membahas pergerakan/aliran nyata dari asal ke tujuan, buat jalur/panah/unit bergerak yang akurat dari asal ke tujuan.
2. KECERDASAN ERA SEJARAH vs MODERN:
   - Untuk era sebelum 1945 (Kerajaan, Kesultanan, Mongol, Majapahit, Kolonial, Perang Kuno), prioritaskan "flagFill": false dengan warna kekaisaran kontras, kapal "sailing_ship", dan ikon sejarah yang sesuai era.
   - Untuk era modern (>= 1945), bebas gunakan "flagFill": true serta unit & ikon modern.
3. WAYPOINT, TIMING KATA & KAMERA:
   - Daftar waypoint proyek: ${wpSummary}
   - KEMUNCULAN SATU PER SATU (WAJIB!): Setiap aset WAJIB memakai "triggerWord" yang BERBEDA dengan jarak minimal 0.7–1.2 detik antar aset sesuai "wordTimings" (JANGAN menumpuk 2–3 aset kecil di kata/detik yang sama agar tidak mengganggu pandangan!). Pilih aset yang benar-benar kuat & literal mewakili tiap frasa ucapan.
   - Untuk rute laut, pakai pelabuhan/selat/laut di "waypoints" agar mengikuti perairan.
   - ${sceneIdx === 0 ? 'Ini Scene 1 (pembuka): sertakan "hook_banner" ("headline" 3–5 kata tajam) + koreografi peta penuh di bawahnya!' : 'Bukan scene pembuka: tidak perlu "hook_banner".'}
   - Kamera selalu "bearing": 0, pilih "zoom" & "cameraMotion" yang paling dramatis dan pas untuk skala cerita scene ini.

Icon valid: ${picKeys}
Unit valid: sailing_ship, aircraft_carrier, nuclear_sub, fighter_jet, stealth_bomber, attack_drone, drone_swarm, awacs_plane, transport_plane, ballistic_missile, cruise_missile, hypersonic_missile, cargo_ship, oil_tanker, amphibious_ship, freight_train, tank_modern, military_convoy, warship_modern, helicopter
Efek prosedural valid (tactical_effect): spotlight, blockade_zone, fire_smoke, radar_sweep, missile_intercept, crosshair_lock, sonar_ping, mushroom_cloud, cyber_pulse, storm_cyclone, earthquake_ripple, tsunami_wave, airstrike_barrage, no_fly_zone, a2ad_bubble

ATURAN SINKRONISASI NARASI & RUTE:
- Setiap aset WAJIB punya "triggerWord" berupa SATU kata persis dari narasi scene ini (saat kata itu diucapkan, aset muncul/bergerak). DILARANG memakai "delay" angka (kecuali hook_banner).
- Proses alam (daratan tenggelam / naiknya permukaan laut / zaman es mencair) WAJIB memakai {"type":"land_flood","preset":"sundaland"} atau "sahul" — DILARANG panah/kapal.
- Jika ada rute A→B, titik pertama = asal narasi, titik terakhir = tujuan narasi (jangan mulai dari tengah laut).

CONTOH FORMAT ASET:
- {"type":"hook_banner","headline":"STRATEGI POLITIK NUSANTARA","subline":"REMPAH · ALIANSI · GEOPOLITIK","color":"#10b981","yPct":0.19,"delay":0.1,"duration":3.0}
- {"type":"glowing_pipeline","waypoints":["Gujarat","Samudera Pasai","Selat Malaka"],"color":"#fbbf24","label":"JALUR REMPAH","triggerWord":"jaringan"}
- {"type":"tapered_arrow","fromPlace":"Pelabuhan Quanzhou","toPlace":"Jawa","color":"#dc2626","secondaryColor":"#facc15","triggerWord":"armada"}
- {"type":"unit_move","unit":"sailing_ship","waypoints":["Gujarat","Samudera Pasai"],"followPath":true,"triggerWord":"berlayar"}
- {"type":"ship_jam","place":"Selat Hormuz","count":9,"unit":"oil_tanker","label":"KAPAL TERJEBAK","triggerWord":"terjebak"}
- {"type":"strike_event","place":"Teluk Persia","targetUnit":"oil_tanker","label":"KAPAL DIBOM","triggerWord":"dibom"}
- {"type":"tactical_effect","effect":"spotlight","place":"Teluk Persia","radiusKm":450,"color":"#f59e0b","triggerWord":"Persia"}
- {"type":"range_ring","place":"Selat Malaka","radiusKm":1200,"color":"#f59e0b","title":"ZONA STRATEGIS","distanceLabel":"1.200 KM","triggerWord":"selat"}
- {"type":"pictogram","icon":"spice_clove","place":"Maluku","label":"Pala & Cengkih","triggerWord":"rempah"}
- {"type":"callout_stat","value":"+500%","label":"LONJAKAN HARGA","color":"#facc15","xPct":0.5,"yPct":0.21,"triggerWord":"melonjak"}
- {"type":"map_label","place":"Samudera Pasai","label":"Samudera Pasai","color":"#facc15","triggerWord":"Pasai"}

Data Scene: ${JSON.stringify(pl)}
Output JSON: {"scene":{"cameraMotion":"tactical_drift","camera":{"lat":3.8,"lon":101.5,"zoom":4.4,"pitch":22,"bearing":0},"highlights":[{"iso":"360","color":"#10b981","flagFill":false}],"assets":[...]}}`, key);
    const g = data?.scene || data?.scenes?.[0] || data;
    if (!g || (!Array.isArray(g.assets) && !g.camera)) throw new Error(`Respons AI untuk Scene ${sceneIdx + 1} kosong.`);
    if (g.focusPlace) t.focusPlace = String(g.focusPlace).trim();
    if (g.hudMode) t.hudMode = String(g.hudMode).trim();
    if (g.cameraMotion) t.cameraMotion = g.cameraMotion;
    if (g.camera && Number.isFinite(Number(g.camera.lat))) t.camera = { lat: +g.camera.lat, lon: +(g.camera.lon ?? g.camera.lng), zoom: Math.max(1.2, Math.min(isDoc()?15:6.5, +g.camera.zoom || 4.0)), pitch: isDoc()?0:Math.max(8, Math.min(32, +g.camera.pitch || 22)), bearing: 0 };
    if (Array.isArray(g.highlights)) t.highlights = g.highlights.map((h) => { const iso = resolveCountryIsoSmart(typeof h === 'string' ? h : (h?.iso || h?.country || h?.code || h?.name)); return iso ? { iso, color: h?.color || (isDoc()?geoPalette[g.highlights.indexOf(h)%5]:'#dc2626'), flagFill: h?.flagFill !== false, opacity: 0.65 } : null; }).filter(Boolean);
    if (Array.isArray(g.assets)) t.assets = g.assets.map((a, ai) => normalizeAiAsset(a, t, sceneIdx, ai)).filter(Boolean);

    // Jalankan enricher & koreografi khusus hanya untuk scene ini
    enrichScenesGuarantee([t], sceneIdx);
    rebuildSfxCache();
    if (autoFocus) {
      state.activeSceneIdx = sceneIdx;
      seekTo(getSceneStartTime(sceneIdx) + 0.08);
    }
    renderScriptList(); renderTimeline(); syncEditor();
    logEl.textContent = `✓ Scene ${sceneIdx + 1}/${scs.length} ("${t.title}") selesai dengan ${visualCount(t)} aset animasi!`;
    showToast(`Scene ${sceneIdx + 1} siap (${visualCount(t)} aset)!`);
  }

  async function runBuildScenes(key) {
    if(isDoc()){rebuildDocShots();return;}
    const scs = state.project.scenes || [];
    for (let i = 0; i < scs.length; i++) {
      await runBuildSingleScene(i, key, { autoFocus: true });
    }
    seekTo(0); renderScriptList(); renderTimeline(); syncEditor();
    const totA = scs.reduce((acc, s) => acc + visualCount(s), 0);
    logEl.textContent = `✓ Selesai! Seluruh ${scs.length} scene dibangun 1 per 1 (${totA} elemen siap diputar)!`;
    showToast(`Selesai: ${scs.length} scene (${totA} animasi) aktif!`);
  }

  document.getElementById('btnGenScript').onclick = async () => {
    const key = getCanvasOrUserKey();
    setAiBusy(true);
    try { await runGenScript(key); }
    catch (e) { logEl.textContent = 'Error: ' + e.message; showToast(e.message); }
    finally { setAiBusy(false); }
  };

  document.getElementById('btnSyncWhisper').onclick = async () => {
    if (!audioEng.voiceBuf) { showToast('Buat atau upload audio voiceover dulu.'); return; }
    setAiBusy(true);
    try { await syncWhisperTimings(audioEng.voiceBuf);retimeEffects(); }
    finally { setAiBusy(false); }
  };

  document.getElementById('btnGenVoice').onclick = async () => {
    const key = getCanvasOrUserKey();
    setAiBusy(true);
    try { await runGenVoice(key); }
    catch (e) { logEl.textContent = 'Error TTS: ' + e.message; showToast(e.message); }
    finally { setAiBusy(false); }
  };

  document.getElementById('inputUploadVoice').onchange = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const buf = await audioEng.decodeVoice(f);
      alignVoiceDsp(buf);
      state.project.scenes.forEach((sc) => { sc.wordTimings = getSceneWordTimings(sc); sc.audioAnalyzed = false; });
      renderScriptList(); renderTimeline(); syncEditor();
      document.getElementById('voiceBadge').textContent = `✓ ${buf.duration.toFixed(1)}s`;
      let synced = false;
      if (document.getElementById('chkAutoWhisper')?.checked) synced = await syncWhisperTimings(buf);
      if(!synced) logEl.textContent='Audio dimuat. Deteksi jeda lokal memperkirakan waktu kata dan batas adegan.';
      if(!synced && getActiveApiKey() && $id('allowSyncAi').checked){
        const key = getCanvasOrUserKey();
        const ok=await analyzeAudioIntoScenesAndWords(buf,key);
        renderScriptList(); renderTimeline(); syncEditor();
        logEl.textContent=ok?'Waktu kata telah disinkronkan.':'Sinkronisasi Gemini tidak tersedia. Menggunakan perkiraan waktu lokal.';
      }
      retimeEffects();
    } catch { showToast('Gagal membaca file audio.'); }
  };

  async function handleBuildActiveScene() {
    const scs = state.project.scenes || [];
    if (!scs.length) { showToast('Buat naskah scene terlebih dahulu.'); return; }
    const idx = Math.max(0, Math.min(state.activeSceneIdx, scs.length - 1));
    const key = getCanvasOrUserKey();
    setAiBusy(true);
    try {
      await runBuildSingleScene(idx, key, { autoFocus: true });
      setPlaying(true);
    } catch (e) { logEl.textContent = 'Error: ' + e.message; showToast(e.message); }
    finally { setAiBusy(false); }
  }
  document.getElementById('btnBuildCurrentScene').onclick = handleBuildActiveScene;
  document.getElementById('btnRebuildActiveScene').onclick = handleBuildActiveScene;

  document.getElementById('btnBuildScenes').onclick = async () => {
    const key = getCanvasOrUserKey();
    setAiBusy(true);
    try { await runBuildScenes(key); setPlaying(true); }
    catch (e) { logEl.textContent = 'Error: ' + e.message; showToast(e.message); }
    finally { setAiBusy(false); }
  };

  document.getElementById('btnAutoFull').onclick = async () => {
    const key = getCanvasOrUserKey();
    setAiBusy(true);
    setPlaying(false);
    try {
      let ttsMessage='';
      await runGenScript(key);
      if (document.getElementById('chkAutoTts').checked) {
        try {
          await runGenVoice(key);
        } catch (ttsErr) {
          logEl.textContent = 'Info TTS: ' + ttsErr.message + ' — lanjut membangun visual peta 3D...';
          ttsMessage='Suara belum selesai. '+ttsErr.message;
        }
      }
      if(isDoc()){
        logEl.textContent='Menata kamera, warna, dan waktu kemunculan label…';
        composeStory(state.project);syncAllUiFromProject();
        await warmDocPreview();docReport(state.project,ttsMessage||'Naskah Gemini siap.');
      }else await runBuildScenes(key);
      seekTo(0);
      setPlaying(true);
      showToast(isDoc()?(ttsMessage?'Visual siap. Cek status suara.':'Dokumenter siap diputar.'):'Video Peta 3D siap diputar.');
    } catch (e) {
      logEl.textContent = 'Error Auto-Director: ' + e.message;
      showToast(e.message);
    } finally {
      setAiBusy(false);
    }
  };


// GeoStory • Pengarah adegan. Semua label berasal dari naskah, bukan kode buatan model.
const framing = {
  focus:'Frasa kunci',field:'Ilustrasi alam',auto:'Otomatis', map:'Peta', route:'Perjalanan', lanes:'Lalu lintas', motion:'Ilustrasi',
  flow:'Proses', compare:'Perbandingan', time:'Kronologi', data:'Angka', border:'Perbatasan'
};
function visualBrief(){
  return [
   'Rencanakan satu komposisi visual tiap adegan. Tulis visual berisi mode dan cues. Variasikan jauh/dekat dan makna gambar sesuai cerita. Gunakan peta untuk orientasi, lalu tunjukkan cara kerja, perubahan, dan hasil dengan gambar.',
   'mode focus untuk konsep abstrak atau subjek di luar katalog, map untuk letak, border untuk batas darat, motion untuk obyek beraksi, route untuk perjalanan dari tempat A ke B, lanes hanya untuk pembagian jalur pelayaran yang dibahas, flow untuk tahapan atau rantai sebab-akibat, compare untuk membandingkan, time untuk perubahan tahun, data untuk besaran yang diucapkan.',
   'cues berisi 2–3 kutipan pendek dari narration, urut, tiap kutipan 1–4 kata tanpa tambahan. Untuk flow ambil tahapan, compare ambil pasangan, route ambil nama asal dan tujuan, time ambil tahun yang disebut, data ambil angka dan satuan. Untuk focus ambil satu atau dua frasa bermakna, misalnya istilah yang sedang dijelaskan atau perubahan utama yang diucapkan. Jangan menyalin kata sambung. Untuk mode lain boleh []. Jangan mengarang isi yang tidak diucapkan.',
   'elements wajib berisi minimal 4 elemen aktif per adegan, masing-masing {kind,label,cue,motion}: kind salah satu dari asset, route, zone, marker, number, title, inset, flow, country, caption; label nama elemennya; cue kutipan persis 1-4 kata dari narration saat elemen itu muncul/bergerak; motion gerakan singkatnya, misalnya bergerak menyusuri rute, berdenyut, tergambar mengikuti aliran, menyala bertahap, muncul membesar. Minimal 2 dari 4 elemen itu harus elemen isi (asset/route/zone/marker/number/flow/country), bukan hanya judul, inset, dan subtitle. Adegan dengan kurang dari 4 elemen aktif tidak diterima.',
   'visual dan illustrations saling melengkapi. Tetap pilih setiap benda dari katalog yang terlihat, meskipun muncul lagi dari adegan sebelumnya. Sebutkan nama benda konkret dalam narasi. Dalam satu kejadian, pertahankan benda yang berinteraksi bersama sampai akhir. Benda utama disebut sejak awal kalimat. Jangan memasukkan obyek yang sekadar kiasan, disangkal, atau belum terjadi.'
  ].join('\n');
}
function visualSpec(raw,narration){
  if(!raw||!Object.hasOwn(framing,raw.mode))return null;
  const line=phraseParts(narration),cues=[];let prev=0;
  for(const value of (Array.isArray(raw.cues)?raw.cues:[]).slice(0,6)){
    const label=docString(value,50),pos=findCue(line,label,prev);
    if(!pos||pos.end-pos.i>6||label.length>36||!String(narration).toLowerCase().includes(label.toLowerCase())||cues.some(q=>cleanName(q.label)===pos.phrase))continue;
    cues.push({label,word:pos.i,end:pos.end});prev=pos.end;
    if(cues.length===3)break;
  }
  return {text:cleanName(narration),mode:raw.mode,cues};
}
const vehicleKind=id=>artDict.get(id)?.group;
const mobileKind=id=>['sea','air','ground'].includes(vehicleKind(id));
const artAuto=sc=>!sc.artMode||sc.artMode==='auto';
function enrichCues(sc,tokens,items){
  const chosen=items.map(a=>({...a,byAI:true}));
  for(const row of localIllustrations(sc,tokens)){
    if(chosen.some(c=>c.id===row.id&&(!c.byAI?Math.abs((c.index||0)-row.index)<7:true)))continue;
    if(chosen.some(c=>{
      const pos=findCue(tokens,c.cue,0,c.occurrence||1);
      return pos&&pos.i<row.index+row.span&&pos.end>row.index&&vehicleKind(row.id)===vehicleKind(c.id);
    }))continue;
    if(items.length&&/^(?:berlayar|pelayaran|penerbangan)$/.test(row.cue))continue;
    chosen.push(row);
  }
  return chosen;
}
const laneTerms=/\b(?:jalur (?:masuk|keluar|terpisah|berlawanan|searah)|pemisah(?:an)? (?:jalur|lalu lintas)|zona pemisah|dua jalur|kedua arah|jalur dua arah|pembagian jalur)\b/;
const maritime=/\b(?:laut|selat|tanker|kapal|maritim|terusan|pelabuhan|perairan|pelayaran|pesisir|samudra|teluk)\b/;

// [ElemenAktif] Aturan user 24 Des 2026: setiap adegan wajib minimal 4
// elemen aktif (terlihat + bergerak/berubah, terikat narasi). Kamera dan
// elemen statis tidak dihitung. Prompt mewajibkan model merencanakannya di
// field elements; renderer menghitung yang benar-benar tampil dan menambah
// elemen bawaan sampai minimal 4 (dan minimal 2 elemen isi).
const ELEMENT_KINDS=['asset','route','zone','marker','number','title','inset','flow','country','caption'];
function editPlan(raw){
  if(!raw||typeof raw!=='object')return null;
  const arr=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
  return {
    camera:{intent:docString(raw.camera?.intent,40),focus:docString(raw.camera?.focus,80),zoom:docString(raw.camera?.zoom,20)},
    texts:arr(raw.texts,12).map(t=>({text:docString(t?.text||t,80),cue:docString(t?.cue,60)})).filter(t=>t.text),
    flags:arr(raw.flags,8).map(f=>docString(f,60)).filter(Boolean),
    zone:docString(raw.zone,80),route:docString(raw.route,120),
    numbers:arr(raw.numbers,8).map(n=>({value:docString(n?.value||n,40),cue:docString(n?.cue,60)})).filter(n=>n.value),
    markers:arr(raw.markers,12).map(m=>({label:docString(m?.label||m,80),cue:docString(m?.cue,60)})).filter(m=>m.label)
  };
}
function elementPlan(raw,narration){
  if(!Array.isArray(raw))return [];
  const out=[];
  for(const e of raw.slice(0,24)){
    const kind=String(e?.kind||'').toLowerCase();
    if(!ELEMENT_KINDS.includes(kind))continue;
    out.push({kind,label:docString(e.label,60),cue:docString(e.cue,60),motion:docString(e.motion,80)});
  }
  return out;
}
function activeElementsOf(sc,p=state.project){
  const list=[],content=[];
  const add=(name,isContent=true)=>{list.push(name);if(isContent)content.push(name);};
  const style=sc.layout?.style||'map',items=allArt(sc);
  if(sc.layout?.header)add('judul-adegan',false);
  if(p.showCaptions!==false&&sc.narration)add('subtitle-karaoke',false);
  add('inset-peta',false);
  items.forEach(a=>add('ilustrasi:'+a.id));
  if(style==='lanes'){
    add('kapal-lajur-masuk');add('kapal-lajur-keluar');add('arus-lajur');add('zona-pemisah');
  }else if(['flow','compare','time','focus'].includes(style)){
    (sc.layout.nodes||[]).forEach((n,i)=>add('simpul-'+(i+1)+':'+(n.label||'')));
    if((sc.layout.nodes||[]).length>1)add('penghubung-aliran');

  }else{
    if(style==='field')add('latar-proses');
    (sc.highlights||[]).forEach(h=>add('negara:'+h.iso));
    (sc.regions||[]).forEach((r,i)=>add('wilayah-'+(i+1)));
    if(sc.link?.length===2)add('rute-tergambar');
    if(sc.showEdge)add('garis-batas-menyala');
    if(sc.effect)add('efek-air:'+sc.effect);
    if(sc.measure&&!sc.noMeasure)add('angka-raksasa');
    (sc.assets||[]).filter(a=>a.type==='map_label').forEach(a=>add('penanda:'+(a.label||'')));
    if(sc.pie&&(sc.regions||[]).length>1)add('diagram-lingkaran');
  }
  return {list,content};
}
function ensureActiveElements(sc,p=state.project){
  if(!sc||!sc.layout)return;
  const {list,content}=activeElementsOf(sc,p);
  const wet=!!sc.layout.wet||itemsWet(sc);
  const pool=wet?['rute-arc','zona-berdenyut','penanda-berdenyut','panah-aliran']
                :['penanda-berdenyut','zona-berdenyut','panah-aliran','rute-arc'];
  const have=new Set(list),fillers=[];
  let total=list.length,isi=content.length;
  for(const kind of pool){
    if(total>=4&&isi>=2)break;
    if(kind==='rute-arc'&&have.has('rute-tergambar'))continue;
    if(kind==='penanda-berdenyut'&&list.some(x=>x.startsWith('penanda:')))continue;
    fillers.push(kind);list.push(kind);content.push(kind);total++;isi++;
  }
  sc.activeFillers=fillers;
  sc.activeElements=list;
  sc.activeContent=content;
}
function itemsWet(sc){return allArt(sc).some(a=>vehicleKind(a.id)==='sea');}
function arrangeVisual(sc,p=state.project){
  if(!sc||!p)return;
  const text=cleanName(sc.narration),items=allArt(sc),tokens=phraseParts(sc.narration);
  const active=artAuto(sc),spec=sc.plan?.visual?.text===text?visualSpec({mode:sc.plan.visual.mode,cues:(sc.plan.visual.cues||[]).map(c=>c?.label)},sc.narration):null;
  const relation=sc.plan?.relation;
  const idx=p.scenes.indexOf(sc),prev=idx>0?p.scenes[idx-1]:null;
  const mode=sc.visualMode||'auto',manual=mode!=='auto',aim=manual?mode:spec?.mode;
  const year=[...String(sc.narration||'').matchAll(/\b(?:1[0-9]{3}|20[0-9]{2})\b/g)].filter(m=>!/^\s*(km|meter|persen|ton|orang|kg|mil|hektare|kilometer)\b/.test(String(sc.narration).slice(m.index+m[0].length)));
  const icons=items.filter(a=>vehicleKind(a.id)==='icon');
  const sea=items.some(a=>vehicleKind(a.id)==='sea');
  const event=items.some(a=>['event','terrain'].includes(vehicleKind(a.id)));
  const wet=maritime.test(cleanName([sc.focusPlace,sc.focusHint,sc.water,sc.narration].join(' ')))||sea;
  const seaStory=wet&&p.scenes.some(s=>laneTerms.test(cleanName(s.narration))&&(!s.focusPlace||!sc.focusPlace||s.focusPlace===sc.focusPlace));
  const lane=seaStory&&(laneTerms.test(text)||/\b(?:pembagian|arus kapal|lalu lintas|navigasi|tabrakan|jalur pelayaran)\b/.test(text));
  const pair=sc.link?.length===2;
  const localNames=()=>icons.map(a=>({word:a.word,label:a.cue,end:a.word+phraseParts(a.cue).length}));
  let cuts=spec?.cues||[];
  const chronology=year.length&&(aim==='time'||/\b(tahun|sejak|pada|hingga|antara|mulai|sampai|era)\b/.test(text)||String(sc.year)===year[0][0]);
  if(chronology)cuts=year.slice(0,3).map(m=>({label:m[0],word:phraseParts(sc.narration.slice(0,m.index)).length}));
  else if(cuts.length<2&&icons.length>=2)cuts=localNames().slice(0,3);
  else if(cuts.length<2&&sc.plan?.second)cuts=visualSpec({mode:'compare',cues:[sc.focusPlace,sc.plan.second]},sc.narration).cues;
  const danger=event||items.some(a=>mobileKind(a.id));
  const comparison=relation==='compare'||/\b(dibanding|berbeda|sedangkan|sementara|sebaliknya|lebih .+ dari|dibandingkan)\b/.test(text);
  const flow=relation==='process'||/\b(menjadi|lalu|menghasilkan|menggerakkan|diproses|kemudian|diolah|mengubah|berubah|mengalir|mengirim|membawa|memicu)\b/.test(text);
  let style='map';
  if(!active)style=items.length?'motion':'map';
  else if(manual&&aim==='map')style='map';
  else if(sc.effect&&!sc.noWater)style='motion';
  else if(event)style='motion';
  else if(lane&&(aim==='lanes'||!manual)&&items.every(a=>vehicleKind(a.id)==='sea')&&!items.some(a=>!['sea','icon'].includes(vehicleKind(a.id))))style='lanes';
  else if(pair)style='route';
  else if(sc.showEdge)style='border';
  else if(chronology&&!danger&&icons.length<=1)style='time';
  else if(!danger&&cuts.length>=2&&(aim==='compare'||(!manual&&comparison&&aim!=='focus'&&aim!=='flow')))style='compare';
  else if(!danger&&cuts.length>=2&&(aim==='flow'||(!manual&&flow)))style='flow';
  else if(sc.measure&&!sc.noMeasure&&!danger&&!items.length)style='data';
  else if(items.length)style='motion';
  if(chooseField(sc,items,style,mode)&&!(idx===0&&p.scenes.length>1&&(sc.focusPlace||sc.focusHint)&&!event&&mode==='auto'))style="field";
  if(!items.length&&active&&!sc.link&&!sc.showEdge&&!sc.effect&&!sc.measure&&cuts.length&&style==='map'&&(aim==='focus'||!manual&&sc.checkPosition))style='focus';
  const keys=new Set();
  const nodes=cuts.map(c=>{
    const ob=icons.find(a=>!keys.has(a)&&a.word>=c.word&&a.word<(c.end||c.word+1));
    if(ob)keys.add(ob);
    return {label:c.label,word:c.word,id:ob?.id};
  });
  if(['flow','compare'].includes(style)&&keys.size<icons.length){
    if(icons.length>=2&&icons.length<=3){nodes.splice(0,nodes.length,...icons.map(a=>({label:a.cue,word:a.word,id:a.id})));}
    else style='motion';
  }
  if(style==='compare'){if(icons.length>2)style='motion';else nodes.length=Math.min(2,nodes.length);}
  const carried=prev&&active&&artAuto(prev)&&(!sc.focusPlace||!prev.focusPlace||prev.focusPlace===sc.focusPlace);
  const escort=sea&&items.some(a=>a.id==='helicopter')&&/\b(?:mengawal|pengawal|mengiringi|di atas|patroli|mendampingi)\b/.test(text);
  const move=items.find(a=>vehicleKind(a.id)==='sea');
  if(active&&move&&carried&&allArt(prev).some(a=>a.id===move.id&&a.end>=prev.duration-.22)&&sc.artDelay==null&&items.length<=3){
    move.start=.01;move.continued=true;
  }
  if(active&&escort&&items.length===2&&sc.artDelay==null){
    for(const a of items){a.start=Math.min(.14,a.start);a.end=sc.duration;a.shared=true;}
  }
  let header=docString(sc.title,66);
  let place=docString(sc.water||sc.focusPlace||sc.focusHint||p.primaryPlace||p.topic||p.title,60);
  if(!sc.customHeader&&!sc.plan&&items.length&&(!header||/^Adegan \d+$/.test(header)||cleanName(header)===cleanName(place))){
    const list=items.map(o=>artDict.get(o.id)?.label).filter(Boolean);
    const title=on=>list.includes(on);
    header=title('Hujan')?'Turunnya hujan':title('Awan')?'Pembentukan awan':title('Uap air')?'Penguapan':title('Panel surya')?'Energi surya':list[0]||header;
  }
  if(!sc.customHeader&&!sc.plan&&!idx&&p.topic&&p.topic.length<=34)header=p.topic;
  if(!sc.customHeader&&prev?.layout?.header===header&&items.length){
    const next=items.map(a=>a.cue).filter(q=>q&&cleanName(q)!==cleanName(header)).at(-1);
    if(next)header=next[0].toUpperCase()+next.slice(1);
  }
  if(!header||/^Adegan \d+$/i.test(header))header=place||p.title||'';
  if(!idx&&place&&cleanName(header)===cleanName(p.title)&&header.length>42)header=place;
  const unlocated=!!sc.checkPosition&&!sc.focusHint&&!sc.water&&!sc.link&&!sc.regions?.length&&!sc.highlights?.length&&!sc.assets?.length&&!sc.cameraPinned;
  sc.layout={style,nodes,unlocated,wet:!!wet,escort,place,header,via:spec?'Gemini':'lokal',seaStory};
  ensureActiveElements(sc,p);
}
function autoLayout(p){
  if(p?.look!=='doc')return;
  for(const sc of p.scenes){
    if(sc.plan||sc.artMode||sc.directCodes||p.directorVersion>=2)planArt(sc,p);
    else arrangeVisual(sc,p);
  }
}
function enhanced(sc){return !!sc.layout&&state.project.cinematic!==false;}
function layoutKind(sc){return enhanced(sc)?sc.layout.style:'plain';}
function setupStyle(sc){
  const current=$id('shotStyle');
  current.value=sc.visualMode||'auto';
  const style=sc.layout?.style||'map';
  current.options[0].textContent='Otomatis · '+framing[style];
  const msg=$id('shotNote');
  msg.textContent=!enhanced(sc)?'Tampilan standar aktif.':sc.visualMode&&sc.visualMode!=='auto'&&style!==sc.visualMode?'Narasi atau objek belum cocok. Tampilan aktif '+framing[style].toLowerCase()+'.':(['flow','compare','time','focus'].includes(style)?sc.layout.nodes.map(x=>x.label).join(style==='compare'?'   /   ':'   →   '):'');
}
$id('shotStyle').onchange=e=>applyArt(s=>{s.visualMode=e.target.value;});
$id('cinematic').onchange=e=>{state.project.cinematic=e.target.checked;pauseStamp='';syncEditor();};


// Ilustrasi vektor. Waktu selalu berasal dari frame, termasuk ketika pengguna menggeser playhead.
function gsSymbol(g,key,x,y,size,t){
  const mint='#83f4df',gold='#ffd479',white='#fff9e8',deep='#0d3042',blue='#449bb5',slate='#185669';
  g.save();g.translate(x,y);g.scale(size/150,size/150);g.lineJoin=g.lineCap='round';
  const seg=(pts,c,d)=>artStroke(g,pts,c,d),shape=(p,c,line,w)=>artShape(g,p,c,line,w);
  const circle=(a,b,r,c,l,d)=>{g.beginPath();g.arc(a,b,r,0,Math.PI*2);if(c){g.fillStyle=c;g.fill();}if(l){g.strokeStyle=l;g.lineWidth=d;g.stroke();}};
  const cloud=()=>shape('M-40 4 C-66 4 -67 -30 -44 -35 Q-23 -71 8 -47 Q27 -50 34 -32 C67 -30 67 4 41 4Z',white,deep,4);
  switch(key){
   case 'gs_rain':case 'gs_cloud':
     g.translate(0,key==='gs_cloud'?22:0);
     if(key==='gs_rain')for(let i=0;i<12;i++){let q=(i*.29+t*1.5)%1;g.globalAlpha=Math.sin(Math.PI*q);let a=i%6*16-37-q*12;seg([[a,q*44],[a-4,q*44+10]],mint,6);}
     g.globalAlpha=1;cloud();break;
   case 'gs_sun':
     g.rotate(t*.23);for(let i=0;i<12;i++){g.rotate(Math.PI/6);seg([[45,0],[55+5*Math.sin(4*t+i*.6),0]],gold,6);}
     circle(0,0,34,gold,white,4);break;
   case 'gs_solar':
     seg([[0,20],[0,46],[-29,46],[29,46]],white,8);
     g.transform(1,0,-.26,1,0,-4);shape('M-52 -36H52V33H-52Z','#276493',white,4);
     for(let j=-1;j<=1;j++)seg([[j*26,-36],[j*26,33]],mint,2);
     for(let j of [-13,10])seg([[-52,j],[52,j]],mint,2);
     g.globalAlpha=.32;g.fillStyle=white;g.fillRect((t*.54%1)*89-51,-35,13,66);break;
   case 'gs_wind':
     shape('M-3 -13L-7 63H7L3 -13Z',white,deep,2);
     g.translate(0,-12);g.rotate(t*1.38);
     for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);shape('M0 0L-6 -19L-2 -61L5 -24Z',white,slate,2);seg([[-1,-51],[-1,-43]],'#fc7347',4);}
     circle(0,0,8,gold,deep,3);break;
   case 'gs_vapor':case 'gs_wave':
     for(let j=0;j<3;j++){
       if(key==='gs_wave'||j===2){
         const pts=[];for(let a=-58;a<=58;a+=2)pts.push([a,-15+j*20+7*Math.sin(a*.081-t*3+j*.8)]);
         seg(pts,[white,mint,blue][j],8);
       }
       if(key==='gs_vapor'){
         const pts=[];for(let i=0;i<30;i++)pts.push([(j-1)*29+6*Math.sin(i*.2-t*4),2-i*1.7]);
         seg(pts,white,5);let a=pts.at(-1)[0];seg([[a-9,-39],[a,-50],[a+9,-39]],white,5);
       }
     }break;
   case 'gs_quake':
     for(let j=0;j<3;j++){const q=(t*.49+j/3)%1;g.globalAlpha=1-q;circle(0,0,62*q,null,gold,5);}
     g.globalAlpha=1;seg([[-61,0],[-35,0],[-26,-14],[-15,12],[-5,-32],[8,36],[20,-15],[30,0],[61,0]],white,6);break;
   case 'gs_storm':
     g.rotate(-t*1.1);for(let i=0;i<3;i++){g.rotate(2*Math.PI/3);shape('M0 -10 C35 -10 43 22 12 61 Q76 8 30 -21 Q8 -32 0 -10',i?white:mint);}circle(0,0,6,gold);break;
   case 'gs_drop':
     shape('M0 -57 C-20 -26 -41 -12 -41 14 A41 41 0 1 0 41 14 Q38 -9 0 -57Z',blue,white,4);shape('M-25 4Q-27 34 1 37Q-16 30 -18 -5Z',mint);break;
   case 'gs_mountain':case 'gs_ice':
     shape('M-64 43L-28 -32L-8 -4L16 -57L64 43Z',key==='gs_ice'?blue:slate,white,4);
     shape('M-42 -5L-28 -32L-11 -8L-24 -11L-31 -3Z M-3 -16L16 -57L36 -16L23 -22L16 -15L9 -23Z',white);break;
   case 'gs_forest':
     for(let j of [-1,1,0]){g.save();g.translate(j*34,j?15:0);g.scale(j?.72:1,j?.72:1);seg([[0,25],[0,54]],gold,8);shape('M0 -61L-24 -18H-13L-32 10H-17L-38 35H38L17 10H32L13 -18H24Z',j?'#32b197':mint,deep,3);g.restore();}break;
   case 'gs_city':
     for(let j=-1;j<=1;j++){let height=[65,103,84][j+1];g.fillStyle=j?blue:slate;g.fillRect(j*36-15,46-height,30,height);g.lineWidth=3;g.strokeStyle=white;g.strokeRect(j*36-15,46-height,30,height);for(let i=0;i<Math.floor((height-9)/17);i++)for(let l of [-1,1]){g.fillStyle=i%2?gold:mint;g.fillRect(j*36+l*6-3,55-height+i*17,6,8);}}seg([[-64,47],[64,47]],white,5);break;
   case 'gs_scroll':
     shape('M-44 -57H22L44 -35V57H-44Z',white,deep,4);shape('M22 -57V-35H44Z',gold,deep,2);
     for(let i=0;i<4;i++)seg([[-28,-24+i*14],[i===3?1:27,-24+i*14]],slate,5);circle(20,29,14,'#dd563b',gold,4);break;
   case 'gs_bridge':
     for(let a of [-35,35])seg([[a,-40],[a,47]],gold,8);
     for(let i=-60;i<=60;i+=12)seg([[i,-5-.024*i*i],[i,20]],white,2);
     g.beginPath();g.moveTo(-65,8);g.lineTo(-35,-40);g.bezierCurveTo(-19,2,19,2,35,-40);g.lineTo(65,8);g.strokeStyle=white;g.lineWidth=4;g.stroke();
     seg([[-67,22],[67,22]],mint,7);break;
  }
  g.restore();
}


// Compositing for both aspect ratios. Coordinates use 720 on the short edge.
const gsGold='#ffdb84',gsMint='#86f6e4',gsInk='#061e2e';
function gsType(g,text,x,y,z,c,max,serif=false,align='center',weight=800){
  g.save();g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
  g.font=(serif?'italic 900 ':weight+' ')+z+'px '+(serif?'Merriweather,Georgia,serif':'Inter,Arial,sans-serif');
  g.shadowColor='#00121cd9';g.shadowBlur=z*.31;g.shadowOffsetY=z*.08;
  g.fillText(text,x,y,max);g.restore();
}
function gsDot(g,x,y,r,c,line,d=1){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);
  if(c){g.fillStyle=c;g.fill();}if(line){g.strokeStyle=line;g.lineWidth=d;g.stroke();}
}
function gsFade(g,w,h,stops){
  const bg=g.createLinearGradient(0,0,0,h);
  for(const [i,c] of stops)bg.addColorStop(i,c);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
}
function gsWater(g,sc,v,k){
  if(!enhanced(sc)||sc.layout.unlocated||sc.water||!sc.layout.wet||v.size<Math.min(v.w,v.h)*3)return;
  const {w,h}=v;
  g.save();g.beginPath();g.rect(0,0,w,h);
  for(const rings of worldRingsByIso.values())for(const r of rings)traceRing(g,r,v);
  g.clip('evenodd');
  gsFade(g,w,h,[[0,'#09354ad9'],[.45,'#014b66ed'],[1,'#031f33ef']]);
  g.beginPath();
  for(const rings of worldRingsByIso.values())for(const r of rings)traceRing(g,r,v);
  g.lineJoin='round';
  for(const [width,stroke] of [[88,'#5dd7d319'],[48,'#75e1d623'],[19,'#71dedb39'],[3,'#fff9d088']]){
    g.lineWidth=width*k;g.strokeStyle=stroke;g.stroke();
  }
  g.restore();
}
function gsFrame(g,sc,p,i,t,w,h,k){
  if(!enhanced(sc))return;
  const {header,place,style}=sc.layout;
  const vertical=h>w,margin=vertical?w*.064:w*.052;
  g.save();
  const fade=p.showCaptions?h*(p.captionY??(vertical?.75:.84)):h;
  gsFade(g,w,h,[[0,'#02131df7'],[.19,'#051a2450'],[.28,'#051a2400']]);
  const lower=bound(fade/h-.17,.46,.8);
  gsFade(g,w,h,[[lower,'#03162600'],[Math.min(.95,lower+.16),p.showCaptions?'#031a29e6':'#031a2970'],[1,'#021523fe']]);
  const schematic=style==='field'||style==='lanes'||style==='route'||style==='flow'||style==='compare'||style==='motion';
  if(!p.showTopHud){
    const heading=place&&cleanName(place)!==cleanName(header)?place:(docString(p.topic||p.title,46)||'GeoStory');
    const eyebrow=cleanName(heading)===cleanName(header)?(sc.layout.wet?'GEOGRAFI MARITIM':'GEOSTORY'):heading.toUpperCase();
    const y=vertical?h*.071:h*.073;
    g.fillStyle=gsGold;g.fillRect(margin,y-2*k,46*k,4*k);
    gsType(g,eyebrow,margin+60*k,y,18*k,gsGold,w*.57,false,'left');
    gsType(g,String(i+1).padStart(2,'0')+'   /   '+String(p.scenes.length).padStart(2,'0'),w-margin,y,16*k,'#e6eff3',w*.17,false,'right');
    const up=easeOutCubic(clamp01(t/.35));g.globalAlpha=.5+.5*up;
    const titleSize=(vertical?53:39)*k;
    g.font='italic 900 '+titleSize+'px Merriweather,Georgia,serif';
    const cap=w-margin*2,full=g.measureText(header).width;
    if(vertical&&full>cap*1.47&&header.includes(' ')){
      const a=header.split(' '),split=a.slice(1).map((_,j)=>j+1).sort((m,n)=>Math.abs(a.slice(0,m).join(' ').length-header.length*.5)-Math.abs(a.slice(0,n).join(' ').length-header.length*.5))[0];
      [a.slice(0,split).join(' '),a.slice(split).join(' ')].forEach((row,j)=>gsType(g,row,margin,y+(47+44*j+(1-up)*9)*k,39*k,'#fffdf6',cap,true,'left'));
    }else gsType(g,header,margin,y+(vertical?65:48)*k+(1-up)*12*k,titleSize,'#fffdf6',cap,true,'left');
    g.globalAlpha=1;
  }
  if(schematic)gsType(g,style==='route'||style==='lanes'?'Skema ilustratif   ·   Tidak berskala':'Ilustrasi',margin,h*.916,15*k,'#d5e5e9',w*.8,false,'left',600);
  gsInset(g,sc,t,w,h,k);
  g.restore();
}
function filmCaptions(g,sc,p,t,w,h,k){
  const words=getSceneWordTimings(sc);if(!words.length||t<words[0].start-.09)return;
  const size=bound(p.captionSize||28,18,44)*k*(w<h?1.39:1.18),max=w*(w<h?.844:.74);
  g.save();g.textAlign='left';g.textBaseline='middle';g.font='850 '+size+'px Inter,Arial,sans-serif';
  const sp=g.measureText(' ').width,measure=a=>g.measureText(a.word).width;
  const rows=[];let row=[],len=0;
  for(const a of words){
    const n=measure(a);
    if(row.length&&(len+n>max||row.length>=7)){rows.push(row);row=[];len=0;}
    row.push(a);len+=n+sp;
  }
  if(row.length)rows.push(row);
  const width=xs=>xs.reduce((n,a)=>n+measure(a)+sp,-sp);
  if(rows.length===3&&words.length<=9){
    const cut=words.slice(1).map((_,i)=>i+1).sort((a,b)=>Math.max(width(words.slice(0,a)),width(words.slice(a)))-Math.max(width(words.slice(0,b)),width(words.slice(b))))[0];
    if(Math.max(width(words.slice(0,cut)),width(words.slice(cut)))<=max*1.18)rows.splice(0,3,words.slice(0,cut),words.slice(cut));
  }
  if(rows.length>2&&rows.length%2&&rows.at(-1).length<3){
    let end=rows.at(-1),prev=rows.at(-2);
    while(prev.length>2&&end.length<3&&width([prev.at(-1),...end])<max)end.unshift(prev.pop());
  }
  let start=0;
  for(let j=2;j<rows.length;j+=2)if(t+.045>=rows[j][0].start)start=j;
  const lines=rows.slice(start,start+2),active=words.filter(a=>a.start<=t+.045).at(-1)||words[0];
  if(lines.length===2){
    const [a,b]=lines;
    while(a.length>2&&width(a)>width(b)*1.34&&width([a.at(-1),...b])<max)b.unshift(a.pop());
  }
  const middle=bound(h*(p.captionY??(w<h?.765:.83)),h*.1,h*.91-size*.65);
  lines.forEach((line,j)=>{
    g.save();g.translate(w*.5,middle+(j-(lines.length-1)/2)*size*1.23);
    const width0=width(line),scale=Math.min(1,max/Math.max(1,width0));g.scale(scale,1);
    let x=-width0*.5;
    g.lineWidth=size*.106;g.lineJoin='round';g.strokeStyle='#03151cc0';g.shadowColor='#000b';g.shadowBlur=size*.2;g.shadowOffsetY=size*.08;
    for(const a of line){g.fillStyle=a===active?gsGold:'#fffdf9';g.strokeText(a.word,x,0);g.fillText(a.word,x,0);x+=measure(a)+sp;}
    g.restore();
  });
  g.restore();
}
function gsArc(g,pts,k,col,t,alpha=1){
  if(pts.length<2)return;
  g.save();g.globalAlpha*=alpha;g.lineJoin=g.lineCap='round';
  g.beginPath();for(const a of pts)g.lineTo(a.x,a.y);
  for(const [width,c] of [[27,'#00162788'],[22,col+'46'],[3,col]]){
    if(width===3){g.setLineDash([12*k,9*k]);g.lineDashOffset=-t*16*k;}
    g.strokeStyle=c;g.lineWidth=width*k;g.stroke();
  }
  g.setLineDash([]);
  for(const frac of [.18,.49,.81]){
    const a=pathPosition(pts,frac),b=pathPosition(pts,frac+.016);
    g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));g.scale(k,k);
    artStroke(g,[[-7,-8],[3,0],[-7,8]],'#062334',7);artStroke(g,[[-7,-8],[3,0],[-7,8]],col,3);g.restore();
  }
  g.restore();
}
function gsTravel(sc,v,a,multi){
  if(vehicleKind(a.id)==='sea'){
    const path=artPassage(sc,v,sc.layout?.escort?'':multi?a.slot:'',a.shipIndex||0,a.shipCount||1);
    if(!path)return;
    const pts=path.map(q=>v.project(q[0],q[1]));
    if(!sc.link){
      const west=a.direction?a.direction==='kiri':/\b(?:ke barat|dari timur)\b/i.test(sc.narration);
      if((pts[0].x>pts.at(-1).x)!==west)pts.reverse();
    }
    return pts;
  }
  if(!sc.link||sc.link.length!==2)return;
  const [b,e]=sc.link.map(q=>v.project(q[1],q[0]));
  const dx=e.x-b.x,dy=e.y-b.y,arc=vehicleKind(a.id)==='ground'?.1:.42;
  return Array.from({length:49},(_,i)=>{let q=i/48;return {x:b.x+dx*q+dy*q*(1-q)*arc,y:b.y+dy*q-dx*q*(1-q)*arc};});
}
function gsSequence(g,sc,t,v,k){
  const {w,h}=v,{style,nodes}=sc.layout,vertical=w<h,compare=style==='compare',time=style==='time';
  const n=nodes.length,wt=getSceneWordTimings(sc),col=[gsMint,gsGold,'#b2e4ff'];
  const stack=vertical&&!compare&&n>1;
  g.save();gsFade(g,w,h,[[0,'#061d29b0'],[.48,'#021d2dda'],[1,'#032032b5']]);
  const R=k*(stack?62:n===3?72:vertical?96:86);
  const pos=nodes.map((a,i)=>{
    let f=n===1?.5:i/(n-1);
    const x=stack?w*.24:w*lerp(vertical?.265:.21,vertical?.735:.79,f),y=stack?h*lerp(n===3?.27:.317,n===3?.572:.534,f):h*(vertical?.392:.437);
    const at=Math.min((wt[a.word]?.start||0),sc.duration-.62);
    return {x,y,at,c:col[i],progress:easeGeo((t-at+.21)/.36)};
  });
  for(let i=1;i<n&&!compare;i++){
    const a=pos[i-1],b=pos[i],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
    const at=f=>[a.x+dx*f,a.y+dy*f],d=(R+8*k)/dist;
    const f=lerp(d,1-d,easeGeo((t-a.at)/Math.max(.4,b.at-a.at)));
    artStroke(g,[at(d),at(1-d)],'#b4edee45',4*k);artStroke(g,[at(d),at(f)],a.c,4*k);
    gsDot(g,...at(f),5*k,a.c);
    if(!time){g.save();g.translate(...at(1-d));g.rotate(Math.atan2(dy,dx));g.scale(k,k);artStroke(g,[[-10,-8],[0,0],[-10,8]],a.c,3);g.restore();}
  }
  if(compare)artStroke(g,[[w*.5,h*.265],[w*.5,h*.59]],'#d5ebe756',2*k);
  nodes.forEach((a,i)=>{
    const {x,y,at,c,progress}=pos[i],elapsed=t-at;
    g.save();g.translate(x,y);g.globalAlpha=.4+.6*progress;
    gsDot(g,0,0,R+7*k,null,c+'45',1.5*k);
    gsDot(g,0,0,R,'#061e31ef',c+'a0',2*k);
    g.beginPath();g.arc(0,0,R,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);g.strokeStyle=c;g.lineWidth=4*k;g.stroke();
    if(!progress){gsDot(g,0,0,5*k,c);g.restore();return;}
    g.globalAlpha=progress;
    if(a.id)artIcon(g,a.id.slice(4),0,0,R*1.44*(.8+.2*progress),elapsed);
    else if(time)gsType(g,a.label,0,0,48*k,c,R*1.68,true);
    else gsType(g,'0'+(i+1),0,0,52*k,c,R*1.38,true);
    if(!time){
      if(stack)gsType(g,a.label,R+39*k,0,34*k,'#fffdf7',w*.526,false,'left');
      else{
        const line=a.label.split(/\s+/);let parts=[a.label];
        if(a.label.length>12&&line.length>1){const half=Math.ceil(line.length/2);parts=[line.slice(0,half).join(' '),line.slice(half).join(' ')];}
        parts.forEach((l,j)=>gsType(g,l,0,R+(38+38*j)*k,32*k,'#fffdf7',w*(n===3?.27:.4)));
      }
    }
    g.restore();
  });
  g.restore();
}
function gsLanes(g,sc,t,v,k){
  // A schematic inset, never plotted as a real shipping lane on top of land.
  const {w,h}=v,vertical=h>w,cy=h*(vertical?.435:.46);
  const line=cleanName(sc.narration),port=/jalur masuk|sisi utara/.test(line),exit=/jalur keluar|sisi selatan/.test(line);
  const divide=/pemisah/.test(line),craft=allArt(sc).filter(a=>vehicleKind(a.id)==='sea');
  const paths=[[],[]],middle=[];
  g.save();
  gsFade(g,w,h,[[0,'#00233630'],[.23,'#022738bb'],[.32,'#003849fa'],[.53,'#033548fd'],[.67,'#012939af'],[1,'#00142722']]);
  const span=vertical?83:62;
  for(let i=0;i<=96;i++){
    const a=i/96,x=w*(a*1.16-.08),y=cy-Math.sin((a-.22)*Math.PI*1.64)*k*(vertical?64:46);
    middle.push([x,y]);
    paths[0].push({x,y:y-span*k});paths[1].push({x,y:y+span*k});
  }
  paths[0].reverse();
  artStroke(g,middle,divide?'#fff1b08a':'#efffff58',k*34);
  for(const [x,y] of middle)artStroke(g,[[x-6*k,y+12*k],[x+6*k,y-12*k]],'#052934b5',3*k);
  for(let i=0;i<2;i++){
    const color=i?gsGold:gsMint,pts=paths[i],weak=i?port&&!exit:exit&&!port;
    gsArc(g,pts,k,color,t,weak?.45:1);
    const which=craft[i]||craft[0];
    const f=.15+.7*((.15*i+(port?.16:exit?.06:divide?.21:0))+.58*clamp01(t/sc.duration));
    const q=pathPosition(pts,f),r=pathPosition(pts,f+.01);
    g.save();g.globalAlpha=weak?.58:1;g.translate(q.x,q.y);g.rotate(Math.atan2(r.y-q.y,r.x-q.x)+Math.PI*.5);
    g.scale(k*.68,k*.68);artWake(g,t);artHull(g,which&&!weak?which.id:'cargo_ship',t);g.restore();
  }
  const labels=[port?'←  Jalur masuk':'←',exit?'Jalur keluar  →':'→'];
  if(divide)gsType(g,'Zona pemisah',w*.5,h*(vertical?.614:.69),30*k,gsGold,w*.72,true);
  else for(let i=0;i<2;i++)gsType(g,labels[i],w*(i?.72:.28),h*(vertical?.619:.693),25*k,i?gsGold:gsMint,w*.42);
  g.restore();
}

function gsInset(g,sc,t,w,h,k){
  // Inset peta kecil kiri bawah: titik posisi kamera berdenyut di peta dunia mini.
  const vertical=h>w,bw=(vertical?104:118)*k,bh=bw*.62,x=(vertical?w*.064:w*.052),y=h-bh-(vertical?h*.085:h*.11);
  g.save();
  g.globalAlpha=.92;g.fillStyle='#04182add';g.strokeStyle='#ffffffcc';g.lineWidth=1.6*k;
  g.beginPath();g.rect(x,y,bw,bh);g.fill();g.stroke();
  g.save();g.beginPath();g.rect(x,y,bw,bh);g.clip();
  g.strokeStyle='#7fd4d955';g.lineWidth=k;
  for(let i=1;i<4;i++){g.beginPath();g.moveTo(x+bw*i/4,y);g.lineTo(x+bw*i/4,y+bh);g.stroke();g.beginPath();g.moveTo(x,y+bh*i/4);g.lineTo(x+bw,y+bh*i/4);g.stroke();}
  const lon=bound(sc.camera?.lon??0,-180,180),lat=bound(sc.camera?.lat??0,-70,80);
  const px=x+bw*(lon+180)/360,py=y+bh*(80-lat)/150;
  const pulse=(t*.7)%1;
  g.beginPath();g.arc(px,py,(4+13*pulse)*k,0,2*Math.PI);g.strokeStyle='rgba(255,90,80,'+(0.85*(1-pulse))+')';g.lineWidth=2*k;g.stroke();
  g.beginPath();g.arc(px,py,3.6*k,0,2*Math.PI);g.fillStyle='#ff5a50';g.fill();g.strokeStyle='#fff';g.lineWidth=1.2*k;g.stroke();
  g.restore();g.restore();
}
function drawActiveFillers(g,sc,t,v,k){
  const {w,h}=v;
  if(!enhanced(sc))gsInset(g,sc,t,w,h,k);
  const fillers=sc.activeFillers||[];
  fillers.forEach((kind,i)=>{
    const start=.3+i*.35,f=easeGeo((t-start)/.45);
    if(f<=0)return;
    g.save();g.globalAlpha=f;
    if(kind==='zona-berdenyut'){
      const cx=w*.5,cy=h*.44;
      for(let r=0;r<2;r++){
        const ph=((t*.45)+r*.5)%1;
        g.beginPath();g.ellipse(cx,cy,(46+120*ph)*k,(30+78*ph)*k,0,0,2*Math.PI);
        g.strokeStyle='rgba(255,96,84,'+(0.75*(1-ph))+')';g.lineWidth=3*k;g.stroke();
      }
      g.beginPath();g.ellipse(cx,cy,46*k,30*k,0,0,2*Math.PI);
      g.fillStyle='rgba(235,60,50,.16)';g.fill();g.strokeStyle='rgba(255,120,105,.8)';g.lineWidth=1.6*k;g.stroke();
    }else if(kind==='penanda-berdenyut'){
      const cx=w*.68,cy=h*.36,ph=(t*.8)%1;
      g.beginPath();g.arc(cx,cy,(8+26*ph)*k,0,2*Math.PI);
      g.strokeStyle='rgba(255,219,132,'+(0.9*(1-ph))+')';g.lineWidth=2.4*k;g.stroke();
      g.beginPath();g.arc(cx,cy,7*k,0,2*Math.PI);g.fillStyle='#ffdb84';g.fill();
      g.strokeStyle='#062334';g.lineWidth=2*k;g.stroke();
      g.beginPath();g.moveTo(cx,cy+7*k);g.lineTo(cx-6*k,cy+24*k);g.lineTo(cx+6*k,cy+24*k);g.closePath();
      g.fillStyle='#ffdb84';g.fill();g.stroke();
    }else if(kind==='panah-aliran'){
      const y=h*.605;
      for(let j=0;j<3;j++){
        const x=w*(.22+.56*(((t*.16)+j/3)%1));
        g.save();g.translate(x,y);g.scale(k,k);
        artStroke(g,[[-13,-13],[4,0],[-13,13]],'#062334',8);
        artStroke(g,[[-13,-13],[4,0],[-13,13]],gsMint,4);
        g.restore();
      }
    }else if(kind==='rute-arc'){
      const pts=[];
      for(let j=0;j<=40;j++){
        const q=j/40;
        pts.push({x:w*(.16+.68*q),y:h*(.58-.24*q)-Math.sin(q*Math.PI)*h*.07});
      }
      gsArc(g,pts,k,gsGold,t,f);
    }
    g.restore();
  });
}
function gsSupplement(g,sc,t,v,k){
  const {w,h}=v,style=layoutKind(sc);
  if(style==='focus'){gsFocus(g,sc,t,v,k);renderArt(g,sc,t,v,k);}
  else if(style==='field'){gsField(g,sc,t,v,k);
    // Benda non-latar tetap digambar; ikon latar sudah digambar gsField.
    for(const a of allArt(sc))if(!fieldKinds.has(a.id.replace('pic:',''))&&t>=a.start&&t<a.end)renderArtItem(g,sc,t,v,k,a);
  }
  else if(style==='lanes'){gsLanes(g,sc,t,v,k);
    // Kapal lajur sudah digambar gsLanes; benda lain tetap tampil.
    for(const a of allArt(sc))if(vehicleKind(a.id)!=='sea'&&t>=a.start&&t<a.end)renderArtItem(g,sc,t,v,k,a);
  }
  else if(['flow','compare','time'].includes(style)){
    gsSequence(g,sc,t,v,k);
    // Ilustrasi benda di luar simpul ikon tetap digambar besar.
    const nodeIds=new Set((sc.layout.nodes||[]).map(n=>n.id).filter(Boolean));
    for(const a of allArt(sc)){
      if(t<a.start||t>=a.end)continue;
      if(vehicleKind(a.id)==='icon'&&nodeIds.has(a.id))continue;
      renderArtItem(g,sc,t,v,k,a);
    }
  }else{
    const craft=allArt(sc).find(a=>mobileKind(a.id));
    if(sc.link&&!craft){
      if(sc.layout.wet&&/\b(?:jalur laut|kapal|maritim|pelayaran|berlayar|rute laut|perairan|samudra)\b/i.test(sc.narration)){
        const path=artPassage(sc,v);
        if(path)gsArc(g,path.map(q=>v.project(q[0],q[1])),k,gsGold,t,easeGeo((t-.44)/.62));
      }else drawConnection(g,sc,t,v,k);
    }
    renderArt(g,sc,t,v,k);
  }
}


// Landscape cutaway for processes on land and in the atmosphere.
const fieldKinds=new Set(['gs_mountain','gs_sun','gs_cloud','gs_vapor','gs_rain','gs_wave','gs_drop','gs_ice','gs_storm','gs_forest','gs_wind','gs_solar','gs_city','volcano','power_bolt']);
function chooseField(sc,items,style,mode){
  if(!artAuto(sc)||mode!=='auto'&&mode!=='field'||sc.link||sc.showEdge||sc.effect&&!sc.noWater||style==='compare'||style==='time'||!items.length||items.length>3)return false;
  const keys=items.map(a=>a.id.replace('pic:',''));
  if(!keys.every(k=>fieldKinds.has(k)))return false;
  if(keys.some(k=>['volcano','gs_ice','gs_rain','gs_vapor','gs_wind','gs_solar','gs_forest','gs_storm'].includes(k)))return true;
  return mode==='field'||keys.length>1&&keys.includes('gs_mountain');
}
function gsField(g,sc,t,v,k){
  g.save();const {w,h}=v,vertical=h>w;
  const items=allArt(sc),find=k=>items.find(a=>a.id.replace('pic:','')===k);
  const on=k=>{const a=find(k);return a?easeGeo((t-a.start+.18)/.48)*(a.end<sc.duration-.02?easeGeo((a.end-t)/.32):1):0;};
  const storm=Math.max(on('gs_rain'),on('gs_storm')),steam=on('gs_vapor'),forest=on('gs_forest'),ash=on('volcano'),wave=on('gs_wave'),panel=on('gs_solar'),wind=on('gs_wind'),power=on('power_bolt');
  const erupt=find('volcano'),built=find('gs_solar')||find('gs_wind')||find('gs_city');
  const terrain=find('gs_mountain')||erupt||find('gs_ice'),ocean=!built&&!erupt&&!find('gs_forest');
  const z=vertical?w/720:h/950,cy=h*(vertical?.55:.574),phase=clamp01(t/sc.duration);
  gsFade(g,w,h,[[0,'#071b33'],[.22,'#12627f'],[.475,'#fac88b'],[.6,'#568893'],[1,'#021623']]);
  g.globalAlpha=Math.max(storm*.86,ash*.64);
  gsFade(g,w,h,[[0,'#041a2f'],[.39,'#426886'],[.65,'#9f9992'],[1,'#112e43']]);g.globalAlpha=1;
  const sun=on('gs_sun'),sx=w*(.74-phase*.055),sy=h*(.292+.018*phase);
  if(sun){
    g.globalAlpha=sun;const light=g.createRadialGradient(sx,sy,z*44,sx,sy,z*282);
    light.addColorStop(0,'#ffe597cc');light.addColorStop(1,'#ffc47a00');g.fillStyle=light;g.fillRect(0,0,w,h);
    gsDot(g,sx,sy,51*z,'#fff2b5');g.globalAlpha=1;
  }
  const cloud=(x,y,s,col)=>{
    g.save();g.translate(x,y);g.scale(z*s,z*s);
    g.beginPath();g.moveTo(-120,0);g.bezierCurveTo(-119,-23,-96,-35,-64,-32);g.bezierCurveTo(-61,-72,-4,-88,20,-43);g.bezierCurveTo(37,-53,70,-55,78,-31);g.bezierCurveTo(112,-37,131,-16,135,0);g.closePath();g.fillStyle=col;g.fill();g.restore();
  };
  const cover=Math.max(storm,on('gs_cloud'));
  g.globalAlpha=.28;
  cloud(w*.26+12*z*t,.363*h,.52,'#fff2d9');cloud(w*.78+8*z*t,.399*h,.31,'#fff8e0');
  g.globalAlpha=cover;
  for(let j=0;j<3;j++)cloud(w*(.19+j*.28)+z*(t*14-44),h*(.326+.012*Math.sin(t+j*3)),1+.3*j,storm>.3?['#7b96a7','#84a1b2','#acc3ce'][j]:'#f5f6ed');
  g.globalAlpha=1;
  const poly=(pts,fill)=>{g.beginPath();for(const [x,y]of pts)g.lineTo(x,y);g.closePath();g.fillStyle=fill;g.fill();};
  const tri=(x,top,wide,low,c)=>poly([[x-wide,low],[x,top],[x+wide,low]],c);
  // Multi-plane mountain ridges, with gentle horizontal parallax.
  for(let j=0;j<3;j++){
    const pts=[[0,h]];
    for(let x=0;x<=w+12*z;x+=10*z){
      let u=x/w+(phase-.5)*.04*(j+1);
      let yy=Math.sin(u*16+j)*.028+Math.cos(u*34+j*4)*.009+Math.sin(u*125)*.002;
      pts.push([x,cy+h*(yy-.129+j*.052)]);
    }
    pts.push([w,h]);poly(pts,['#4b7b87','#295b6c','#16455a'][j]);
  }
  if(terrain){
    const x=w*(erupt?.52:.41)+(phase-.5)*28*z,y=h*(erupt?.397:.319),d=(cy-y),span=Math.min(w*.63,z*433);
    g.save();g.translate(x,y);g.scale(span/310,d/210);
    poly([[-320,212],[-182,140],[-101,90],[-26,0],[25,0],[90,83],[136,117],[223,160],[319,212]],'#234454');
    poly([[-320,212],[-167,130],[-99,85],[-26,0],[3,3],[-38,103],[-94,137],[-92,163]],erupt?'#936249':'#5c8891');
    poly([[16,8],[97,103],[172,152],[88,131],[69,117],[50,113]],'#122f43');
    if(!erupt){
      poly([[-98,88],[-32,0],[-7,-16],[25,0],[71,56],[113,115],[43,69],[39,78],[9,37],[-21,96],[-34,54]],find('gs_ice')?'#cff1ee':'#72aa9e');
      poly([[-98,88],[-7,-16],[7,0],[-21,49],[-35,35]],find('gs_ice')?'#fff8e9':'#a9c997');
    }else if(ash){
      g.globalAlpha=ash;
      g.shadowColor='#fd7735';g.shadowBlur=25*z;
      gsDot(g,0,1,19,'#ff953b');
      for(let j=0;j<4;j++){
        const path=[[0,0]];for(let i=0;i<16*ash;i++)path.push([(j-1.5)*i*6+Math.sin(i+j)*7,i*11]);
        artStroke(g,path,'#c44227',9);artStroke(g,path,'#ffbe58',4);
      }
      g.shadowBlur=0;
      for(let j=0;j<43;j++){
        let q=(t*.36+j*.121)%1;g.globalAlpha=ash*(1-q)*.86;
        gsDot(g,(Math.sin(j*78)*64+42)*q,-q*178-14,(14+q*43),j%3?'#273a45':'#684940');
      }
      for(let j=0;j<37;j++){
        let q=(t*.95+j*.137)%1;g.globalAlpha=ash*(1-q);
        gsDot(g,Math.sin(j*38)*128*q,-q*(1-q)*(160+139*detHash(j))+q*q*70,2+j%4,j%2?'#ff7e24':'#ffed9e');
      }
    }
    g.restore();
  }
  if(ocean){
    g.save();g.translate(0,cy);
    gsFade(g,w,h-cy,[[0,'#3696a9'],[.32,'#0e627f'],[1,'#032034']]);
    for(let i=0;i<86;i++){
      const a=detHash(i*5)*w,y=(detHash(i+100)*.19)*h;
      g.globalAlpha=(.14+detHash(i)*.32);
      g.fillStyle=Math.abs(a-sx)<65*z&&sun>.5?'#ffd479':'#83e3e9';
      g.fillRect(a+11*z*Math.sin(t*1.3+i),y,z*(8+detHash(i+4)*47),z*2.4);
    }
    if(steam){
      for(let i=0;i<5;i++){
        const q=(t*.43+i*.21)%1,xx=w*(.13+i*.184)+z*9*Math.sin(q*4+i),yy=z*23-h*.196*q;
        g.globalAlpha=steam*Math.sin(q*Math.PI);
        const p=[];for(let j=0;j<24;j++)p.push([xx+z*7*Math.sin(j*.26),yy+j*z*3]);
        artStroke(g,p,'#fcfadc',4*z);artStroke(g,[[xx-10*z,yy+12*z],[xx,yy],[xx+10*z,yy+12*z]],'#fffad3',4*z);
      }
    }
    if(wave)for(let j=0;j<3;j++){
      const pts=[];for(let xx=0;xx<w;xx+=3*z)pts.push([xx,z*(12+20*j+6*Math.sin(xx/z*.033-t*1.9+j))]);
      g.globalAlpha=.76*wave;artStroke(g,pts,'#87eee0',3*z);
    }
    g.restore();
  }else{
    poly([[0,cy-20*z],[w*.32,cy+15*z],[w,cy-40*z],[w,h],[0,h]],'#205e57');
    poly([[0,cy+15*z],[w*.67,cy+42*z],[w,cy+12*z],[w,h],[0,h]],'#103945');
  }
  if(forest){
    g.globalAlpha=forest;for(let j=0;j<45;j++){
      const x=detHash(21*j)*w,y=cy+(j*4-61)*z,size=(41+j*2)*z;
      tri(x,y-size,size*.35,y,['#104233','#528967','#1e6455'][j%3]);tri(x-size*.13,y-size*.76,size*.16,y,'#317b5a');
    }g.globalAlpha=1;
  }
  if(wind)for(let i=0;i<3;i++){
    g.globalAlpha=wind;gsSymbol(g,'gs_wind',w*(.2+i*.24),cy-z*(80+i*4),z*(172+i*41),t+i*.44);
  }
  if(panel){
    g.globalAlpha=panel;g.save();g.translate(w*.44,cy-26*z);g.scale(z,z);
    for(let j=0;j<2;j++){
      const dx=(j-.5)*201;
      g.fillStyle='#c3d8dd';g.fillRect(dx-6,-20,12,90);
      g.save();g.transform(1,0,-.36,1,dx,-12);
      artShape(g,'M-97 -69H97V52H-97Z','#133963','#b2dde2',4);
      for(let a=-2;a<=2;a++)artStroke(g,[[a*32,-69],[a*32,52]],'#81b9d0',2);
      for(let a=1;a<=3;a++)artStroke(g,[[-96,-69+a*30],[96,-69+a*30]],'#79abc5',2);
      g.fillStyle='#fff9cf55';g.fillRect((t*.66%1)*166-96,-68,22,119);g.restore();
    }g.restore();
  }
  if(power){
    g.globalAlpha=power;artIcon(g,'power_bolt',w*.81,cy-52*z,110*z,t);
  }
  if(on('gs_city')){g.globalAlpha=on('gs_city');gsSymbol(g,'gs_city',w*.78,cy-61*z,182*z,t);}
  if(on('gs_drop')){g.globalAlpha=on('gs_drop');gsSymbol(g,'gs_drop',w*.37,cy-82*z,168*z,t);}
  if(storm){
    g.globalAlpha=storm*.72;
    for(let j=0;j<120;j++){
      const q=(detHash(j)+t*(.98+detHash(83+j)*.43))%1,x=(.035+detHash(j*11)*.96)*w-q*30*z,y=h*(.34+q*.242);
      artStroke(g,[[x,y],[x-3*z,y+17*z]],'#c3f2fa',2*z);
    }
  }
  g.restore();
}


// Avoid implying a geographic location when a script has none.
function gsBackdrop(g,v,t,k){
  const {w,h}=v;
  g.save();gsFade(g,w,h,[[0,'#081d30'],[.52,'#0b3e52'],[1,'#051526']]);
  g.lineWidth=k;
  for(let n=0;n<29;n++){
    g.beginPath();
    for(let i=0;i<=100;i++){
      const u=i*.01;
      g.lineTo(w*u,h*(.318+n*.012+.088*Math.sin(u*5+t*.31+n*.085)+.027*Math.sin(u*13-.25*t)));
    }
    g.strokeStyle=n%5?'#68c4cd24':'#98f9dc4d';g.stroke();
  }
  g.restore();return 'studio';
}
function gsFocus(g,sc,t,v,k){
  const {w,h}=v,words=getSceneWordTimings(sc),nodes=sc.layout.nodes;
  gsFade(g,w,h,[[.1,'#03162632'],[.42,'#041929c9'],[.82,'#03162645']]);
  const split=h>w,begin=h*.432;
  nodes.forEach((a,i)=>{
    const s=i?Math.min(words[a.word]?.start||0,sc.duration-.75):0,f=easeGeo((t-s+.09)/.42);
    if(f<=0)return;
    const y=begin+(i-(nodes.length-1)/2)*h*.117;
    g.save();g.globalAlpha=f;g.translate(w*.5,y+(1-f)*18*k);
    const c=i%2?gsGold:gsMint;
    g.fillStyle=c;g.fillRect(-34*k*f,-44*k,68*k*f,3*k);
    gsType(g,a.label,0,0,(split?56:46)*k,'#fff9ee',w*.8,true);g.restore();
  });
}

const samples=[
 ['Energi matahari','Bagaimana energi matahari dipakai di Indonesia?\nPanel surya mengubah cahaya matahari menjadi listrik.\nBaterai menyimpan energi untuk dipakai saat malam.\nListrik kemudian mengalir ke rumah warga.'],
 ['Siklus air','Mengapa hujan turun di pegunungan Indonesia?\nPanas matahari membuat air laut menguap.\nUap air mendingin dan membentuk awan.\nSaat tetes air makin berat, hujan pun turun.'],
 ['Perjalanan udara','Apa yang terlihat dalam penerbangan ini?\nPesawat terbang dari Jakarta menuju Singapura.\nDari udara, kapal kargo terlihat melintas di laut.'],
 ['Jejak perdagangan','Apa yang dibawa kapal layar dari Indonesia?\nPedagang memuat rempah ke kapal layar di pelabuhan.\nKapal layar kemudian berlayar membawa cengkih.']
];
samples.forEach(([label],i)=>$id('quickStart').add(new Option(label,i)));
$id('quickStart').onchange=e=>{if(e.target.value==='')return;const [name,script]=samples[Number(e.target.value)];$id('draftText').value=script;$id('draftName').value=name;};

  // Startup & 60fps Main Loop
  unpackGeo();
  syncAllUiFromProject();loadVoice();initDive();





  let pauseStamp='', dirtyStamp=0;
  for(const ev of ['click','input','change','wheel','pointermove'])document.addEventListener(ev,e=>{if(ev!=='pointermove'||dragState.active)dirtyStamp++;},true);
  document.fonts.ready.then(()=>dirtyStamp++);
  document.fonts.load('italic 900 42px Merriweather').then(()=>dirtyStamp++);
  






  let lastTs = performance.now();
  function mainLoop(now) {
    if(state.isEncoding){requestAnimationFrame(mainLoop);return;}
    try {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const tot = getTotalDuration();
      if (state.isPlaying) {
        const prevT = state.playTime;
        const voiceT = audioEng.getVoicePlayhead();
        if (voiceT !== null) {
          // Lock playhead strictly to Web Audio hardware clock so voiceover & Karaoke subtitles never drift
          state.playTime = voiceT;
          state.playAnchorTime = voiceT;
          state.playAnchorWallMs = now;
        } else if (state.isRecording) {
          // During HD video recording, use wall-clock elapsed time so frame-encoding spikes never desync video duration
          state.playTime = state.playAnchorTime + Math.max(0, (now - state.playAnchorWallMs) / 1000);
        } else {
          state.playTime += dt;
          state.playAnchorTime = state.playTime;
          state.playAnchorWallMs = now;
        }
        if (state.playTime >= tot) {
          if (state.isRecording && mediaRecorder) mediaRecorder.stop();
          else {
            state.playTime = 0;
            state.playAnchorTime = 0;
            state.playAnchorWallMs = now;
            state.firedSfx.clear();
            audioEng.startVoice(0);
          }
        }
        if (state.project.sfxEnabled) {
          for (let i = 0; i < sfxCache.length; i++) {
            const ev = sfxCache[i];
            const k = `${i}:${ev.k}`;
            if (ev.t >= prevT - 0.015 && ev.t <= state.playTime && !state.firedSfx.has(k)) {
              state.firedSfx.add(k);
              audioEng.playSfx(ev.k);
            }
          }
        }
      }
      const allowMapLibreDrag = !state.isPlaying && Boolean(globeCtrl?.isMapLibre);
      compCanvas.style.pointerEvents = allowMapLibreDrag ? 'none' : 'auto';
      document.getElementById('stageHint').textContent = state.isPlaying
        ? 'MKM 3D SATELLITE GLOBE LIVE · Klik untuk Pause'
        : 'PAUSE: Drag Geser · Scroll Zoom · Shift/Klik Kanan Tilt · Klik Play';
      const camOv = (!state.isPlaying && state.manualExplore)
        ? (state.manualCam || globeCtrl?.getCurrentCamera() || null)
        : null;
      const stamp=[state.playTime,state.activeSceneIdx,dirtyStamp,flagLoading.size,iconPending.size,atlasRevision,state.manualExplore,state.isPlaying,state.isRecording].join('/');
      if(isDoc()&&!state.isPlaying&&pauseStamp===stamp){requestAnimationFrame(mainLoop);return;}
      pauseStamp=stamp;
      const info = renderFrame(compCtx, compCanvas.width, compCanvas.height, state.project, state.playTime, camOv);
      if (info.index !== state.activeSceneIdx) {
        state.activeSceneIdx = info.index;
        renderTimeline();
        syncEditor();
        renderScriptList();
      }
      document.getElementById('txtTimeCur').textContent = fmtTime(state.playTime);
      document.getElementById('txtTimeTot').textContent = ` / ${fmtTime(tot)}`;
      document.getElementById('txtSceneLabel').textContent = `Scene ${info.index + 1}: ${info.scene?.title || ''}`;
      scrubber.value = Math.round((state.playTime / Math.max(0.1, tot)) * 1000);
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(mainLoop);
  }

  requestAnimationFrame(mainLoop);
window.GeoStoryDirector={accept:(d,topic,idea)=>acceptDocScript(d,topic,idea),scenes:()=>state.project.scenes.map(s=>({title:s.title,style:s.layout?.style,illustrations:allArt(s).map(a=>a.id+'@'+a.start+'-'+a.end+'/'+s.duration),illustrationCount:allArt(s).length,activeElements:(s.activeElements||[]).length}))};
window.geoStoryReady=true;
})(window.geoStoryResources);
delete window.geoStoryResources;
