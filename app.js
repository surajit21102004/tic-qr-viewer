(function () {
  var root = document.getElementById('app');
  if (!root) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeTile(label, value) {
    var tile = el('div', 'tile');
    tile.appendChild(el('div', 'tile-label', label));
    tile.appendChild(
      el('div', 'tile-val', value && String(value).trim() ? value : '—')
    );
    return tile;
  }

  function categoryLabel(cat) {
    var map = {
      COMPUTER: 'Computer',
      MONITOR: 'Monitor',
      LAPTOP: 'Laptop',
      PRINTER: 'Printer',
      UPS: 'UPS',
    };
    return map[cat] || cat || 'Device';
  }

  function statusLabel(st) {
    return st === 'In Use' ? 'Active (In Use)' : st || 'Unknown';
  }

  function renderAsset(data) {
    root.replaceChildren();

    var isAlert = data.st === 'Under Repair' || data.st === 'Need Replacement';
    var topCard = el('div', isAlert ? 'card card-alert' : 'card');

    var badges = el('div', 'badges');
    badges.appendChild(el('span', 'id-pill', data.id || 'UNKNOWN'));
    badges.appendChild(el('span', 'pill', categoryLabel(data.c)));
    if (data.o) {
      badges.appendChild(
        el(
          'span',
          data.o === 'Personal' ? 'pill pill-personal' : 'pill pill-office',
          data.o
        )
      );
    }
    topCard.appendChild(badges);

    var titleText = [data.b, data.m].filter(Boolean).join(' ') || 'TIC Asset';
    topCard.appendChild(el('h1', 'device-title', titleText));

    var statusClass =
      data.st === 'In Use'
        ? 'status-banner status-ok'
        : isAlert
          ? 'status-banner status-warn'
          : 'status-banner status-spare';
    var banner = el('div', statusClass);
    banner.appendChild(
      el('div', '', 'Device Status: ' + statusLabel(data.st))
    );

    if (data.st === 'Under Repair' && (data.rgb || data.rv || data.rd || data.ri)) {
      var parts = [];
      if (data.rgb) parts.push('Given by: ' + data.rgb);
      if (data.rv) parts.push('Vendor: ' + data.rv);
      if (data.rd) parts.push('Date: ' + data.rd);
      if (data.ri) parts.push('Issue: ' + data.ri);
      banner.appendChild(el('div', 'status-sub', parts.join(' • ')));
    } else if (data.st === 'Need Replacement' && data.ri) {
      banner.appendChild(el('div', 'status-sub', 'Reason: ' + data.ri));
    }

    topCard.appendChild(banner);
    root.appendChild(topCard);

    // Assigned Employee, Department & Location
    var assignCard = el('div', 'card');
    assignCard.appendChild(
      el('h2', 'section-title', 'Assigned Employee, Department & Location')
    );
    var assignGrid = el('div', 'grid');
    assignGrid.appendChild(
      makeTile('Assigned Employee', data.emp || 'Unassigned')
    );
    assignGrid.appendChild(makeTile('Department', data.dep));
    assignGrid.appendChild(makeTile('Location', data.loc));
    assignGrid.appendChild(makeTile('Room No.', data.rm));
    assignCard.appendChild(assignGrid);
    root.appendChild(assignCard);

    // Detailed Hardware Specifications
    if (Array.isArray(data.sp) && data.sp.length > 0) {
      var specCard = el('div', 'card');
      specCard.appendChild(
        el('h2', 'section-title', 'Detailed Hardware Specifications')
      );
      var specGrid = el('div', 'grid');
      for (var i = 0; i < data.sp.length; i += 1) {
        var pair = data.sp[i];
        if (Array.isArray(pair) && pair.length >= 2) {
          specGrid.appendChild(makeTile(pair[0], pair[1]));
        }
      }
      specCard.appendChild(specGrid);
      root.appendChild(specCard);
    }

    // Peripherals (Keyboard / Mouse)
    if (data.kb || data.ms) {
      var perCard = el('div', 'card');
      perCard.appendChild(el('h2', 'section-title', 'Keyboard & Mouse'));
      var perGrid = el('div', 'grid');
      if (data.kb) {
        perGrid.appendChild(
          makeTile(
            'Keyboard',
            [data.kb.b, data.kb.c].filter(Boolean).join(' • ')
          )
        );
      }
      if (data.ms) {
        perGrid.appendChild(
          makeTile(
            'Mouse',
            [data.ms.b, data.ms.c].filter(Boolean).join(' • ')
          )
        );
      }
      perCard.appendChild(perGrid);
      root.appendChild(perCard);
    }

    // Software Used
    if (Array.isArray(data.sw) && data.sw.length > 0) {
      var swCard = el('div', 'card');
      swCard.appendChild(el('h2', 'section-title', 'Software Used'));
      var chipList = el('div', 'chip-list');
      for (var j = 0; j < data.sw.length; j += 1) {
        var swItem = data.sw[j];
        if (!Array.isArray(swItem) || !swItem[0]) continue;
        var chip = el('span', 'sw-chip');
        chip.appendChild(el('span', '', swItem[0]));
        var isLic = swItem[1] === 1 || swItem[1] === 'Yes';
        chip.appendChild(
          el(
            'span',
            isLic ? 'sw-lic' : 'sw-unlic',
            isLic ? 'Licensed' : 'Unlicensed'
          )
        );
        chipList.appendChild(chip);
      }
      swCard.appendChild(chipList);
      root.appendChild(swCard);
    }

    // Purchase & Warranty
    if (data.pd || data.we || data.nt) {
      var metaCard = el('div', 'card');
      metaCard.appendChild(el('h2', 'section-title', 'Purchase & Notes'));
      var metaGrid = el('div', 'grid');
      if (data.pd) metaGrid.appendChild(makeTile('Purchase Date', data.pd));
      if (data.we) metaGrid.appendChild(makeTile('Warranty Expiry', data.we));
      if (data.nt) metaGrid.appendChild(makeTile('Notes', data.nt));
      metaCard.appendChild(metaGrid);
      root.appendChild(metaCard);
    }
  }

  function renderEmptyState(message) {
    root.replaceChildren();
    var card = el('div', 'card');
    card.appendChild(el('h1', 'device-title', 'TIC QR Asset Viewer Ready'));
    card.appendChild(
      el(
        'p',
        'brand-sub',
        message ||
          'Scan any Topgrip Instruments Company asset QR sticker with Google Lens or your phone camera to open its details here.'
      )
    );

    var sampleBtn = el('button', 'btn', 'Preview Sample Asset');
    sampleBtn.type = 'button';
    sampleBtn.addEventListener('click', function () {
      renderAsset({
        id: 'TIC-COM-041',
        c: 'COMPUTER',
        b: 'AOC',
        m: 'Workstation',
        o: 'Office',
        st: 'In Use',
        emp: 'Aditya Saha',
        dep: 'Software',
        loc: 'First Floor',
        rm: 'Room 201',
        sp: [
          ['Processor (CPU)', 'AMD Ryzen 7'],
          ['Generation', 'Ryzen 7000 Series'],
          ['RAM Size & Type', '16GB LPDDR5'],
          ['Storage / ROM', '512GB NVMe SSD'],
          ['Operating System', 'Windows 11 Pro'],
        ],
        kb: { b: 'Logitech', c: 'Active' },
        ms: { b: 'Dell', c: 'Active' },
        sw: [
          ['Antigravity', 1],
          ['VS Code', 1],
          ['AutoCAD', 1],
        ],
      });
    });
    card.appendChild(sampleBtn);
    root.appendChild(card);
  }

  var params = new URLSearchParams(window.location.search);
  var encoded = params.get('d');
  if (!encoded) {
    renderEmptyState();
    return;
  }

  try {
    if (!window.LZString) {
      throw new Error('Decoder library not loaded.');
    }
    var jsonStr = window.LZString.decompressFromEncodedURIComponent(encoded);
    if (!jsonStr) {
      throw new Error('Invalid or corrupted QR payload.');
    }
    var parsed = JSON.parse(jsonStr);
    renderAsset(parsed);
  } catch (err) {
    renderEmptyState(
      'Unable to read asset details from this QR link. Please scan a valid TIC asset sticker.'
    );
  }
})();
