/* =========================================================
   icons.js — 线性图标库（24×24, stroke=currentColor）
   用法：icon('truck')  →  <svg class="ic" ...>
   ========================================================= */
(function () {
  var P = {
    info:
      '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="7.5" r="0.5" fill="currentColor"/>',
    truck:
      '<path d="M2.6 7.2h10.6v9.2H2.6z"/><path d="M13.2 10.4h3.6l3.4 3.4v2.6h-7"/>' +
      '<circle cx="6.4" cy="17.8" r="1.7"/><circle cx="16.6" cy="17.8" r="1.7"/>',
    cube:
      '<path d="M12 2.8 20.2 7v10L12 21.2 3.8 17V7L12 2.8Z"/>' +
      '<path d="M3.8 7 12 11.4 20.2 7"/><path d="M12 11.4v9.8"/>',
    shield:
      '<path d="M12 2.8 19.4 5.7v6.2c0 4.3-3 7.3-7.4 8.8-4.4-1.5-7.4-4.5-7.4-8.8V5.7L12 2.8Z"/>' +
      '<path d="m9.2 11.9 2.2 2.2 3.9-4.3"/>',
    leaf:
      '<path d="M20.4 3.6C11.4 3.6 5.2 8.9 5.2 16.6c0 1.3.2 2.5.6 3.6"/>' +
      '<path d="M20.4 3.6c.8 9-5.3 14.6-14 14.6"/><path d="M4.9 20.2 14.6 10.4"/>',
    pen:
      '<path d="M4.2 19.8l3.9-1L19.3 7.6a1.9 1.9 0 0 0 0-2.7l-.6-.6a1.9 1.9 0 0 0-2.7 0L4.9 15.6l-.7 4.2Z"/>' +
      '<path d="m14.6 5.4 4 4"/>',
    refresh:
      '<path d="M20.2 12a8.2 8.2 0 1 1-2.4-5.8"/><path d="M20.6 3.9v4.7h-4.7"/>',
    layers:
      '<path d="M12 4 20 8.2l-8 4.2-8-4.2L12 4Z"/><path d="m4.4 12.6 7.6 4 7.6-4"/>' +
      '<path d="m4.4 16.4 7.6 4 7.6-4"/>',
    grid:
      '<rect x="3.6" y="3.6" width="7" height="7" rx="1.5"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.5"/>' +
      '<rect x="3.6" y="13.4" width="7" height="7" rx="1.5"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.5"/>',
    sofa:
      '<path d="M4.6 12.6V9.9a2.4 2.4 0 0 1 2.4-2.4h10a2.4 2.4 0 0 1 2.4 2.4v2.7"/>' +
      '<path d="M3 12.6h18v4.3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4.3Z"/><path d="M7 18.9v1.7M17 18.9v1.7"/>',
    bed:
      '<path d="M2.9 19.2V9.4"/><path d="M2.9 14.6h18.2"/><path d="M21.1 19.2v-4.6"/>' +
      '<path d="M6.2 14.6v-3.1h4.6v3.1"/><path d="M12.4 11.5h6.3a2.4 2.4 0 0 1 2.4 2.4v.7"/>',
    dining:
      '<circle cx="12" cy="12" r="4.4"/><path d="M3.4 6.6v10.8"/><path d="M6.2 6.6v3.4a2.8 2.8 0 0 1-2.8 2.8"/>' +
      '<path d="M20.6 6.6v10.8"/><path d="M18.2 6.6v10.8"/>',
    desk:
      '<path d="M2.9 10.2h18.2"/><path d="M5.4 10.2V19.4"/><path d="M18.6 10.2V19.4"/>' +
      '<rect x="8.6" y="4.4" width="6.8" height="4.8" rx="1.1"/>',
    lamp:
      '<path d="M12 3.2v3.4"/><path d="M6.4 12.6 12 6.6l5.6 6"/><path d="M6.4 12.6h11.2"/>' +
      '<path d="M12 12.6v5.2"/><path d="M8.6 20.6h6.8"/>',
    pot:
      '<path d="M5 10.4h14v5.2a4.2 4.2 0 0 1-4.2 4.2H9.2A4.2 4.2 0 0 1 5 15.6v-5.2Z"/>' +
      '<path d="M3.2 12.8h1.6M19.2 12.8h1.6"/><path d="M9.4 6.8c0-1.5 1.2-1.7 1.2-3.2"/>' +
      '<path d="M13.4 6.8c0-1.5 1.2-1.7 1.2-3.2"/>',
    crib:
      '<path d="M4 8.6h16"/><path d="M4 8.6v10.2"/><path d="M20 8.6v10.2"/><path d="M4 14.4h16"/>' +
      '<path d="M8 8.6v5.8M12 8.6v5.8M16 8.6v5.8"/>',
    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 12H1.8M22.2 12h-2.4"/>' +
      '<path d="M6.2 6.2 4.5 4.5M19.5 19.5l-1.7-1.7M6.2 17.8 4.5 19.5M19.5 4.5l-1.7 1.7"/>',
    store:
      '<path d="M4.2 9.8V19h15.6V9.8"/><path d="M3 9.8 4.8 5h14.4L21 9.8"/>' +
      '<path d="M9.4 19v-5.6h5.2V19"/>',
    sparkle:
      '<path d="M12 3.4 13.9 9l5.6 1.9L13.9 12.8 12 18.4 10.1 12.8 4.5 10.9 10.1 9 12 3.4Z"/>',
    check:
      '<path d="m4.8 12.6 4.6 4.6L19.4 7"/>',
    checkCircle:
      '<circle cx="12" cy="12" r="9"/><path d="m8.1 12.3 2.8 2.8 5-5.9"/>',
    arrow:
      '<path d="M4.4 12h15.2"/><path d="m13.6 6.2 5.8 5.8-5.8 5.8"/>',
    plus:
      '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    chat:
      '<path d="M4 5.6h16v9.6H9.4L5.2 19v-3.8H4z"/>',
    handshake:
      '<path d="M3 10.6 7 7l3.4 2.8L12 8.4l1.6 1.4L17 7l4 3.6"/>' +
      '<path d="M7 7 3 10.6v3.2L6 16l2.2-1.6"/><path d="M17 7l4 3.6v3.2L18 16l-2.2-1.6"/>' +
      '<path d="M10.4 12.6 12 14.2l1.6-1.6"/>',
    swatch:
      '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8"/>',

    /* ---- 装修编辑页 UI 用 ---- */
    image:
      '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.4"/><circle cx="8.6" cy="9.6" r="1.6"/>' +
      '<path d="m4.6 17.4 4.8-4.6 3.4 3 2.6-2.4 4.2 4"/>',
    video:
      '<rect x="3.2" y="5.6" width="17.6" height="12.8" rx="2.4"/><path d="m10.4 9.4 5 2.6-5 2.6V9.4Z"/>',
    eye:
      '<path d="M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12Z"/>' +
      '<circle cx="12" cy="12" r="2.8"/>',
    eyeOff:
      '<path d="M4 4.4 20 20.4"/><path d="M9.6 6.8A9.8 9.8 0 0 1 12 6.4c6 0 9.4 5.6 9.4 5.6a17 17 0 0 1-3.2 3.9"/>' +
      '<path d="M6.3 8.6A16.6 16.6 0 0 0 2.6 12S6 17.6 12 17.6a9.7 9.7 0 0 0 3.4-.6"/>' +
      '<path d="M10.2 10.3a2.8 2.8 0 0 0 3.5 3.5"/>',
    brush:
      '<path d="M14.6 4.6 19.4 9.4"/><path d="M17.4 2.8a2.4 2.4 0 0 1 3.4 0 2.4 2.4 0 0 1 0 3.4l-1.4 1.4-3.4-3.4 1.4-1.4Z"/>' +
      '<path d="M15.4 8 6.6 16.8a3.4 3.4 0 0 0 4.8 4.8L20.2 12.8"/>',
    monitor:
      '<rect x="2.8" y="4.4" width="18.4" height="12" rx="1.8"/><path d="M8.4 19.8h7.2"/><path d="M12 16.4v3.4"/>',
    tablet:
      '<rect x="4.6" y="2.8" width="14.8" height="18.4" rx="2.4"/><path d="M11 18.4h2"/>',
    mobileDevice:
      '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 18.4h2"/>',
    link:
      '<path d="M10 13.8a3.6 3.6 0 0 0 5.1 0l2.6-2.6a3.6 3.6 0 0 0-5.1-5.1l-1 1"/>' +
      '<path d="M14 10.2a3.6 3.6 0 0 0-5.1 0l-2.6 2.6a3.6 3.6 0 0 0 5.1 5.1l1-1"/>',
    alignLeft:
      '<path d="M3.6 6h16.8M3.6 12h10.8M3.6 18h14.4"/>',
    alignCenter:
      '<path d="M3.6 6h16.8M6.6 12h10.8M4.8 18h14.4"/>',
    alignRight:
      '<path d="M3.6 6h16.8M9.6 12h10.8M6 18h14.4"/>',
    alignBoxLeft:
      '<path d="M4.5 4.5v15M8.5 10.5h8M8.5 14.5h8"/>',
    alignBoxCenter:
      '<path d="M12 4.5v15M7.5 10.5h9M7.5 14.5h9"/>',
    alignBoxRight:
      '<path d="M19.5 4.5v15M7.5 10.5h8M7.5 14.5h8"/>',
    alignBoxTop:
      '<path d="M4.5 4.5h15M9.5 8.5v7M14.5 8.5v4"/>',
    alignBoxMiddle:
      '<path d="M4.5 12h15M9.5 7.5v9M14.5 7.5v9"/>',
    alignBoxBottom:
      '<path d="M4.5 19.5h15M9.5 11.5v4M14.5 8.5v7"/>',
    chevron:
      '<path d="m6.4 9.6 5.6 5.4 5.6-5.4"/>',
    chevronRight:
      '<path d="m9.4 6.2 5.8 5.8-5.8 5.8"/>',
    copy:
      '<rect x="8.6" y="8.6" width="11.8" height="11.8" rx="2.4"/>' +
      '<path d="M15.8 8.6V6.2a2.2 2.2 0 0 0-2.2-2.2H6.2A2.2 2.2 0 0 0 4 6.2v7.4a2.2 2.2 0 0 0 2.2 2.2h2.4"/>',
    clock:
      '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 1.9"/>',
    history:
      '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.4 4.1v4.7h4.7"/><path d="M12 8v4.4l3.1 1.8"/>',
    undo:
      '<path d="M8.6 6.8 4.4 11l4.2 4.2"/><path d="M4.6 11h9.1a5.1 5.1 0 0 1 0 10.2H9.4"/>',
    redo:
      '<path d="M15.4 6.8 19.6 11l-4.2 4.2"/><path d="M19.4 11h-9.1a5.1 5.1 0 0 0 0 10.2h4.3"/>',
    play:
      '<path d="M8.6 5.6v12.8L19 12 8.6 5.6Z"/>',
    list:
      '<path d="M3.8 6.4h16.4M3.8 12h16.4M3.8 17.6h10.4"/>',
    text:
      '<path d="M4.6 6.4h14.8"/><path d="M12 6.4v11.2"/><path d="M8.6 17.6h6.8"/>',
    weight:
      '<path d="M5.2 18.4 9.8 5.6h4.4l4.6 12.8"/><path d="M7.2 14.2h9.6"/>' +
      '<path d="M17.6 5.6h1.6M17.6 18.4h1.6" stroke-width="2.6"/>',
    trash:
      '<path d="M4.6 7h14.8"/><path d="M9.4 7V4.8h5.2V7"/><path d="M6.6 7l.9 12.2h9l.9-12.2"/>',
    carousel:
      '<rect x="6.6" y="6" width="10.8" height="12" rx="1.6"/><path d="M3.4 9v6M20.6 9v6"/>',
    seo:
      '<circle cx="11" cy="11" r="6.4"/><path d="m15.8 15.8 4 4"/><path d="M8.6 11h4.8M11 8.6v4.8"/>',
    search:
      '<circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.6 15.6 4.4 4.4"/>',
    map:
      '<path d="M9 4.5 3.6 6.6v12.9l5.4-2.1 5.4 2.1 5.4-2.1V4.5l-5.4 2.1L9 4.5Z"/>' +
      '<path d="M9 4.5v12.9M14.4 6.6v12.9"/>',
    pin:
      '<path d="M12 21s6.4-6.1 6.4-10.9a6.4 6.4 0 1 0-12.8 0C5.6 14.9 12 21 12 21Z"/>' +
      '<circle cx="12" cy="10" r="2.3"/>',
    palette:
      '<path d="M12 21a9 9 0 0 1-9-9c0-4.97 4.03-9 9-9 4.14 0 7.64 2.8 8.68 6.64.44 1.63-.82 3.36-2.5 3.36h-2.18c-1 0-1.82.82-1.82 1.82 0 .44.16.85.43 1.17.65.77.5 1.94-.3 2.58A8.93 8.93 0 0 1 12 21Z"/>' +
      '<circle cx="7.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.2" fill="currentColor"/>',
    sliders:
      '<path d="M3.8 8h16.4M3.8 16h16.4"/>' +
      '<circle cx="9" cy="8" r="2.4" fill="#fff"/><circle cx="15.6" cy="16" r="2.4" fill="#fff"/>',
    wand:
      '<path d="M4.2 19.8 14.9 9.1"/>' +
      '<path d="M16.5 3.4l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9.9-2.2Z"/>' +
      '<path d="M6.6 4.6l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5.5-1.2Z"/>',
    checkCircleFilled:
      '<circle cx="12" cy="12" r="10" fill="#1677ff" stroke="none"/><path d="m7.8 12.2 2.8 2.8 5.6-5.8" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    circleEmpty:
      '<circle cx="12" cy="12" r="9.5" stroke="#d0d5dd" stroke-width="1.8" fill="#ffffff"/>',
    lineWidth:
      '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    boxSquare:
      '<rect x="4" y="4" width="16" height="16" rx="2" stroke-width="1.6"/>',
    chevronDown:
      '<path d="m6 9 6 6 6-6"/>',
    /* ---- 顶栏六图标 ---- */
    menu:
      '<path d="M3.4 6.6h17.2M3.4 12h17.2M3.4 17.4h17.2"/>',
    components:
      '<rect x="9.7" y="4.7" width="4.6" height="4.6" rx="1.1" transform="rotate(45 12 7)"/>' +
      '<rect x="4.7" y="9.7" width="4.6" height="4.6" rx="1.1" transform="rotate(45 7 12)"/>' +
      '<rect x="14.7" y="9.7" width="4.6" height="4.6" rx="1.1" transform="rotate(45 17 12)"/>' +
      '<rect x="9.7" y="14.7" width="4.6" height="4.6" rx="1.1" transform="rotate(45 12 17)"/>',
    browser:
      '<rect x="3.8" y="4.4" width="16.4" height="15.2" rx="3.4"/><path d="M3.8 9.6h16.4"/>' +
      '<circle cx="7.2" cy="7" r="0.95" fill="currentColor" stroke="none"/>' +
      '<circle cx="10" cy="7" r="0.95" fill="currentColor" stroke="none"/>',
    sitemap:
      '<rect x="9.1" y="3.8" width="5.8" height="5.2" rx="1.6"/><path d="M12 9v3.4"/>' +
      '<path d="M6.6 12.4h10.8"/><path d="M6.6 12.4v2.4M17.4 12.4v2.4"/>' +
      '<rect x="4" y="14.8" width="5.2" height="5.2" rx="1.6"/>' +
      '<rect x="14.8" y="14.8" width="5.2" height="5.2" rx="1.6"/>',
    gear:
      '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>' +
      '<circle cx="12" cy="12" r="3"/>',

    /* ---- 组件库分类 ---- */
    factory:
      '<path d="M3.8 20.2V10.4l4.6-3.4v13.2"/><path d="M8.4 20.2h11.8V6.6h-5.4v7.8"/>' +
      '<path d="M10.2 20.2v-4.2h3.2v4.2"/><path d="M13.2 6.6V4.8h1.8"/>',
    office:
      '<path d="M4 20.2V5h10.4v15.2"/><path d="M14.4 9.8h5.6v10.4"/>' +
      '<path d="M6.6 8h2.4v2.4H6.6zM10.2 8h2.4v2.4h-2.4zM6.6 13h2.4v2.4H6.6zM10.2 13h2.4v2.4h-2.4z"/>' +
      '<path d="M10.8 20.2v-4.4h1.6v4.4"/>',
    team:
      '<circle cx="8.6" cy="7.4" r="2.8"/><path d="M4.4 17.6c0-2.3 1.9-4.2 4.2-4.2s4.2 1.9 4.2 4.2"/>' +
      '<path d="M14.6 5.6a2.8 2.8 0 0 1 0 5.6"/><path d="M16.4 13.6c1.2.6 2 1.9 2 3.4"/>',
    partners:
      '<circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8.4" r="2.5"/>' +
      '<path d="M4.4 17.4c0-2 1.6-3.6 3.6-3.6s3.6 1.6 3.6 3.6"/><path d="M15.6 17.4c0-2 1.6-3.6 3.6-3.6s3.6 1.6 3.6 3.6"/>' +
      '<path d="m11 11.4 1 1 1-1"/>',
    award:
      '<circle cx="12" cy="8.6" r="4.6"/><path d="M8.8 12.6 7.2 19.6l4.8-2.6 4.8 2.6-1.6-7"/>' +
      '<path d="m12 6.4 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3 1-2Z" fill="currentColor" stroke="none"/>',
    culture:
      '<path d="M12 20.4 4.8 13.2a4 4 0 0 1 5.6-5.7l1.6 1.7 1.6-1.7a4 4 0 0 1 5.6 5.7L12 20.4Z"/>',
    franchise:
      '<path d="M4.6 9.4 6.4 4.8h11.2L19.4 9.4"/><path d="M4.6 9.4h14.8v8.4a2 2 0 0 1-2 2H6.6a2 2 0 0 1-2-2V9.4Z"/>' +
      '<path d="M9.6 19.8v-4.8h4.8v4.8"/><path d="M10.4 12.6h3.2"/>',
    policy:
      '<rect x="4.8" y="3.6" width="14.4" height="16.8" rx="2"/>' +
      '<path d="M8.6 8.4h6.8M8.6 12h6.8M8.6 15.6h4.2"/><path d="M15.4 16.8 16.4 17.8l2.4-2.6"/>',
    channel:
      '<circle cx="12" cy="12" r="2.3"/><circle cx="5.4" cy="6" r="1.7"/><circle cx="18.6" cy="6" r="1.7"/>' +
      '<circle cx="5.4" cy="18" r="1.7"/><circle cx="18.6" cy="18" r="1.7"/>' +
      '<path d="m6.9 7.3 3 3M17.1 7.3l-3 3M6.9 16.7l3-3M17.1 16.7l-3-3"/>',
    flow:
      '<rect x="4" y="4" width="5" height="5" rx="1.2"/><rect x="4" y="9.6" width="5" height="5" rx="1.2"/>' +
      '<rect x="4" y="15.2" width="5" height="5" rx="1.2"/>' +
      '<path d="M11.2 6.5h5.2M14.6 4.8l2.2 1.7-2.2 1.7M11.2 17.7h5.2M14.6 16l2.2 1.7-2.2 1.7"/>',
    phone:
      '<path d="M6 3.8h3.4l1.4 4.2-2 1.5a12.8 12.8 0 0 0 4.4 4.4l1.5-2 4.2 1.4v3.4a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4 6a2 2 0 0 1 2-2.2Z"/>',
    custom:
      '<circle cx="6" cy="6.6" r="2.5"/><circle cx="6" cy="17.4" r="2.5"/>' +
      '<path d="M8.2 8.5 19.8 20.1M8.2 15.5 19.8 3.9"/>',
    bulb:
      '<path d="M9.4 4.6a5.6 5.6 0 0 0-2 10.8c.7.4 1.1 1 1.1 1.7v1.5h3v-1.5c0-.7.4-1.3 1.1-1.7a5.6 5.6 0 0 0-3.2-10.8Z"/>' +
      '<path d="M8.6 19.8h1.8M9.5 21.4h1.8"/><path d="M9.4 6.4v2.6M8 9h2.8"/>',
    thumbsUp:
      '<path d="M7.2 10.8H4.6c-.8 0-1.4.6-1.4 1.4v7c0 .8.6 1.4 1.4 1.4h2.6"/>' +
      '<path d="M7.2 20.6h9a1.8 1.8 0 0 0 1.8-1.4l1.3-5.2a1.8 1.8 0 0 0-1.7-2.2h-4l.7-3a2 2 0 0 0-3.4-1.7l-3.7 3.3Z"/>',
    caseShow:
      '<rect x="3.6" y="8.2" width="16.8" height="11.4" rx="1.6"/>' +
      '<path d="M9.6 8.2V6a1.4 1.4 0 0 1 1.4-1.4h2a1.4 1.4 0 0 1 1.4 1.4v2.2"/>' +
      '<path d="M3.6 13.4h16.8"/><path d="M10 13.4v1.6h4V13.4"/>',
    specs:
      '<rect x="3.6" y="14.6" width="16.8" height="5.2" rx="1.2"/>' +
      '<path d="M6.6 17.2h1.2M9.8 14.6v1.2M12.8 17.2h1.2M16 14.6v1.2M16.6 17.2h1.6"/>',
    benefit:
      '<path d="M3.8 19.6h16.4"/><path d="M5.6 15.8 9.8 10.4l3.2 3.2 5-6.6"/><path d="M15 6.8h3.8v3.8"/>',
    scene:
      '<path d="M3.8 19.6 9.6 7.8l4.2 6.4 2.4-3 4.4 8.4H3.8Z"/><circle cx="17" cy="6" r="1.9"/>',
    detail:
      '<rect x="4.4" y="3.6" width="11.4" height="14" rx="1.6"/><circle cx="16.2" cy="15.8" r="3.2"/>' +
      '<path d="m18.4 18.2 2.6 2.6"/><path d="M7.2 7.2h5.4M7.2 10.2h5.4"/>',
    download:
      '<path d="M12 3.8v10"/><path d="m7.8 10.4 4.2 4.2 4.2-4.2"/><path d="M4.6 19.8h14.8"/>',
    faq:
      '<path d="M4 5.6h16v9.6H9.4L5.2 19v-3.8H4z"/><path d="M10 8.6a2.1 2.1 0 0 1 4.2.7c0 1.5-2.2 1.7-2.2 2.8"/>' +
      '<circle cx="12" cy="14" r=".7" fill="currentColor" stroke="none"/>',
    recommend:
      '<rect x="3.8" y="8.2" width="16.4" height="12" rx="1.4"/><path d="M12 8.2v12M3.8 12.2h16.4"/>' +
      '<path d="M12 8.2c-1.8 0-3.8-.7-3.8-2.2a1.9 1.9 0 0 1 3.8-.8c.4-2 1.6-3 3-3a1.9 1.9 0 0 1 1.9 2.2c0 1.5-2 2.6-4.9 2.8Z"/>',
    result:
      '<path d="M3.8 20.2h16.4"/><rect x="4.6" y="12.6" width="3.4" height="7.6" rx=".6"/>' +
      '<rect x="9.6" y="9" width="3.4" height="11.2" rx=".6"/><rect x="14.6" y="5.4" width="3.4" height="14.8" rx=".6"/>' +
      '<path d="M18.4 4.2 19.6 5.4l2.2-2.6"/>',
    rating:
      '<circle cx="12" cy="12" r="8.6"/><path d="m12 7.6 1.5 3.1 3.5.5-2.5 2.5.6 3.5-3.1-1.6-3.1 1.6.6-3.5-2.5-2.5 3.5-.5 1.5-3.1Z"/>',
    proposal:
      '<rect x="4.8" y="4" width="10" height="16" rx="1.6"/><path d="m17.4 6 1.4 1.4-6.4 6.4-2.4.6.6-2.4 6.2-6Z"/>',
    success:
      '<path d="M7.8 4h8.4v5a4.2 4.2 0 0 1-8.4 0V4Z"/><path d="M7.8 5.8H5.2a3.2 3.2 0 0 0 3.1 3.6M16.2 5.8h2.6a3.2 3.2 0 0 1-3.1 3.6"/>' +
      '<path d="M12 13.2v2.4M9.2 19.8h5.6M10.4 16.2h3.2"/>',
    brand:
      '<path d="M4.2 3.8h6.8l8.8 8.8a1.8 1.8 0 0 1 0 2.6l-5.2 5.2a1.8 1.8 0 0 1-2.6 0L3.8 11.6V4.6Z"/>' +
      '<circle cx="8.4" cy="8.4" r="1.4"/>',
    news:
      '<rect x="3.8" y="5.2" width="16.4" height="13.6" rx="1.6"/><path d="M3.8 9.4h16.4"/>' +
      '<path d="M6.8 12.2h5M6.8 15.2h5M13.4 12.2h4M13.4 15.2h4"/>',
    footer:
      '<rect x="3.8" y="4.4" width="16.4" height="15.2" rx="2"/><path d="M3.8 15.4h16.4"/>' +
      '<path d="M6.6 18h3M11.4 18h6"/>',
    copyright:
      '<circle cx="12" cy="12" r="8.4"/><path d="M15.4 9.6a4.6 4.6 0 1 0 0 4.8"/>',
    intro:
      '<path d="M4 5.6h16v9.6H9.4L5.2 19v-3.8H4z"/><path d="M8.6 9.2c.7-.6 1.5-.9 2.2-.5M8.6 12.6c.7.6 1.5.9 2.2.5"/>' +
      '<path d="M14 9.2c.7-.6 1.5-.9 2.2-.5M14 12.6c.7.6 1.5.9 2.2.5"/>',
    lock:
      '<rect x="5.4" y="10" width="13.2" height="10.4" rx="2"/><path d="M8.6 10V7.8a3.4 3.4 0 0 1 6.8 0V10"/><path d="M12 14.4v2.6"/>',


    star:
      '<path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9L12 3.2Z"/>',
    starFill:
      '<path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9L12 3.2Z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    send:
      '<path d="M20.6 3.4 3.4 10.2l6.6 2.4 2.4 6.6 8.2-15.8Z"/><path d="m10 12.6 4.4-4.4"/>',
    sendFill:
      '<path d="M20.6 3.4 3.4 10.2l6.6 2.4 2.4 6.6 8.2-15.8Z" fill="currentColor" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>',
    compass:
      '<circle cx="12" cy="12" r="8.4" fill="currentColor" stroke="none"/>' +
      '<path d="m15.6 8.4-1.9 4.7-4.7 1.9 1.9-4.7 4.7-1.9Z" fill="#fff" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>',
    breadcrumb:
      '<rect x="3.4" y="5.2" width="17.2" height="13.6" rx="2.6"/><path d="M3.4 9.2h17.2"/>' +
      '<path d="M6.6 12.6h4.6M6.6 15.6h7.4"/>',
    catalog:
      '<rect x="4.4" y="3.4" width="15.2" height="17.2" rx="2.4"/>' +
      '<rect x="7.2" y="6.8" width="9.6" height="6.8" rx="1"/>' +
      '<path d="m8 11.8 2.2-2.2 1.8 1.8 1.4-1.2 2 1.8"/><path d="M7.2 16.6h9.6"/>',
    manual:
      '<rect x="3.8" y="4" width="6.4" height="6.4" rx="1.4"/><path d="M14 6h6.2M14 9.6h4.4"/>' +
      '<rect x="3.8" y="13.6" width="6.4" height="6.4" rx="1.4"/><path d="M14 15.6h6.2M14 19.2h4.4"/>',
    service:
      '<rect x="3.8" y="4.4" width="16.4" height="15.2" rx="2.6"/>' +
      '<path d="M7.4 9h9.2M7.4 12.4h9.2M7.4 15.8h5.8"/>',
    basket:
      '<path d="M4.4 9.4h15.2l-1.6 9.4H6L4.4 9.4Z"/><path d="M8.4 9.4 12 4.2l3.6 5.2"/>' +
      '<path d="M9.4 12.8v3M12 12.8v3M14.6 12.8v3"/>',
    users:
      '<circle cx="9.4" cy="8.2" r="2.8"/><path d="M4.2 19.6c0-2.9 2.3-5.2 5.2-5.2s5.2 2.3 5.2 5.2"/>' +
      '<path d="M15.6 5.9a3.2 3.2 0 0 1 0 6.1"/><path d="M17.6 14.6c1.5.6 2.6 2.1 2.6 4"/>',
    help:
      '<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.6c0 1.5-2.4 1.8-2.4 3.3"/>' +
      '<circle cx="12" cy="17" r="0.7" fill="currentColor" stroke="none"/>',
    form:
      '<rect x="4" y="3.8" width="16" height="16.4" rx="2.6"/><path d="M7.4 8.4h9.2M7.4 11.6h9.2"/>' +
      '<rect x="7.4" y="15" width="5.6" height="2.2" rx="1.1"/>',
    solutions:
      '<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="3"/><path d="m8.2 9.8 3.8 3.8 3.8-3.8"/>',
    archive:
      '<rect x="3.4" y="4.2" width="17.2" height="4.4" rx="1.5"/>' +
      '<path d="M5.2 8.6v9.4a1.8 1.8 0 0 0 1.8 1.8h10a1.8 1.8 0 0 0 1.8-1.8V8.6"/><path d="M9.8 12.6h4.4"/>',
    flag:
      '<path d="M6.2 20.6V3.6"/><path d="M6.2 4.6h10.6l-2.2 3.6 2.2 3.6H6.2"/>',

    cornerAll:
      '<rect x="4.5" y="4.5" width="15" height="15" rx="3.5" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="M4.5 9V7a2.5 2.5 0 0 1 2.5-2.5h2M15 4.5h2a2.5 2.5 0 0 1 2.5 2.5v2M19.5 15v2a2.5 2.5 0 0 1-2.5 2.5h-2M9 19.5H7a2.5 2.5 0 0 1-2.5-2.5v-2" stroke="#1677ff" stroke-width="2.2"/>',
    cornerInd:
      '<path d="M4.5 8.5V6a1.5 1.5 0 0 1 1.5-1.5h2.5M15.5 4.5H18a1.5 1.5 0 0 1 1.5 1.5v2.5M19.5 15.5V18a1.5 1.5 0 0 1-1.5 1.5h-2.5M8.5 19.5H6a1.5 1.5 0 0 1-1.5-1.5v-2.5" stroke="currentColor" stroke-width="1.8"/>',
    paddingAll:
      '<rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" stroke-width="1.6"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.6"/>',
    paddingInd:
      '<rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" stroke-width="1.6"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" stroke="#1677ff" stroke-width="2" fill="#1677ff" fill-opacity="0.12"/>',
    marginAll:
      '<rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke="currentColor" stroke-dasharray="2.5 2" stroke-width="1.4"/><rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.6"/>',
    marginInd:
      '<rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke="#1677ff" stroke-dasharray="2.5 2" stroke-width="1.6"/><rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.6"/>',

    /* ---- 头部导航（m6）用 ---- */
    mail:
      '<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="2.2"/><path d="m3.4 6.6 8.6 6.3 8.6-6.3"/>',
    globe:
      '<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8"/>' +
      '<path d="M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6S14.4 18.2 12 20.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z"/>',
    headset:
      '<path d="M4.4 15.4v-3a7.6 7.6 0 0 1 15.2 0v3"/>' +
      '<path d="M4.4 14.2h2.2a1.4 1.4 0 0 1 1.4 1.4v2.6a1.4 1.4 0 0 1-1.4 1.4H6a1.6 1.6 0 0 1-1.6-1.6v-3.8Z"/>' +
      '<path d="M19.6 14.2h-2.2a1.4 1.4 0 0 0-1.4 1.4v2.6a1.4 1.4 0 0 0 1.4 1.4H18a1.6 1.6 0 0 0 1.6-1.6v-3.8Z"/>',
    user:
      '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.6 20.4c0-3.7 3.3-6.2 7.4-6.2s7.4 2.5 7.4 6.2"/>',
    facebook:
      '<path d="M14.6 8.4h2.2V5.4h-2.2c-2.1 0-3.6 1.5-3.6 3.6v1.8H9v3h2v6.2h3v-6.2h2.2l.4-3h-2.6V9.2c0-.5.2-.8.6-.8Z" fill="currentColor" stroke="none"/>',
    whatsapp:
      '<path d="M12 3.6a8.4 8.4 0 0 0-7.2 12.7L3.6 20.6l4.5-1.2A8.4 8.4 0 1 0 12 3.6Z"/>' +
      '<path d="M9.2 8.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.7 1.5c.1.3 0 .5-.1.7l-.5.6c-.1.2-.2.3 0 .6.4.6.9 1.1 1.5 1.5.3.2.4.1.6 0l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.4.2.4.4.4.6v.6c0 .3 0 .6-.6.9-.5.3-1.2.4-1.8.2-1.2-.3-2.4-.9-3.4-1.9s-1.6-2.1-1.9-3.4c-.2-.7-.1-1.3.2-1.8Z" fill="currentColor" stroke="none"/>',
    xSocial:
      '<path d="M5.2 4.6h3.9l4 5.4 4.5-5.4h1.9l-5.6 6.7 6 8.1h-3.9l-4.3-5.8-4.8 5.8H5l5.9-7.1L5.2 4.6Z" fill="currentColor" stroke="none"/>',
    more:
      '<circle cx="5.4" cy="12" r="1.5" fill="currentColor" stroke="none"/>' +
      '<circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>' +
      '<circle cx="18.6" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    navLayout:
      '<rect x="3" y="5" width="18" height="4.2" rx="1.4"/><rect x="3" y="11.4" width="18" height="3.4" rx="1.2"/><rect x="3" y="16.6" width="18" height="2.6" rx="1.2"/>',
    cell:
      '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.4"/><path d="M3.4 10.2h17.2"/>',
    drag:
      '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6" stroke-linecap="round"/>',
    instagram:
      '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.6"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.9" r="1" fill="currentColor" stroke="none"/>',
    linkedin:
      '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="3.4"/>' +
      '<path d="M7.4 10.2v6.4M7.4 7.4v.1M11 16.6v-6.4M11 12.6c0-1.4.9-2.4 2.2-2.4 1.4 0 2.2.9 2.2 2.6v3.8"/>',
    youtube:
      '<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="4"/><path d="m10.2 9.2 5.4 2.8-5.4 2.8V9.2Z" fill="currentColor" stroke="none"/>',
    dragDots:
      '<circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none"/>' +
      '<circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none"/>' +
      '<circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
    menuLevel:
      '<path d="M4 7h16M4 17h16"/><path d="M10 12h4M7.5 12l1.8-1.8M7.5 12l1.8 1.8M16.5 12l-1.8-1.8M16.5 12l-1.8 1.8"/>',
    pinterest:
      '<circle cx="12" cy="12" r="8.6"/><path d="M10.6 17.4 13 9.4"/><path d="M10.6 12.4c-.6.5-1 1.4-1 2.3 0 1.6 1 2.7 2.3 2.7 2.4 0 4.2-2.2 4.2-4.8 0-2-1.5-3.6-3.7-3.6-2.7 0-4.5 2-4.5 4.2 0 .7.2 1.3.6 1.7"/>',
    telegram:
      '<path d="M20.4 4.6 3.6 11.2l4.9 1.7 1.8 5.2 2.7-3.4 4.6 3.5 2.8-13.6Z"/><path d="m8.5 12.9 9.2-6.1-5.9 7.1"/>',
    footer:
      '<rect x="3.2" y="4.2" width="17.6" height="6.4" rx="1.8"/><path d="M3.2 14.4h17.6M5.6 17.6h5.2M13.4 17.6h5"/>',
    reddit:
      '<circle cx="12" cy="13.6" r="6.4"/><path d="M6.2 11.2c.8-.9 2-1 2.9-.2M17.8 11.2c-.8-.9-2-1-2.9-.2"/><path d="m12 7.2.8-3.4 2.8.8"/><circle cx="15.6" cy="4.6" r="1.1"/><circle cx="9.4" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="14.6" cy="13" r="1" fill="currentColor" stroke="none"/><path d="M9.6 16.2c1.4.9 3.4.9 4.8 0"/>'
  };

  window.icon = function (name, cls) {
    var body = P[name] || P.sparkle;
    return (
      '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + body + '</svg>'
    );
  };
})();
