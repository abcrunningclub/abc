document.addEventListener("DOMContentLoaded", function () {

  function tbcColorClass(status) {
    if (status === "Invited" || status === "Invitation Only") return " btn-tbc-accent";
    if (status === "Postponed") return " btn-tbc-red";
    return "";
  }

  /* Mobile nav toggle ----------------------------------------------------*/
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  var links = document.querySelector(".nav-links");

  if (toggle && nav && links) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      links.classList.toggle("open");
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        links.classList.remove("open");
      });
    });
  }

  /* Gallery search ---------------------------------------------------------*/
  var gallerySearch = document.querySelector("#gallery-search");
  var galleryGrid = document.querySelector("#gallery-grid");
  if (gallerySearch && galleryGrid) {
    var galleryStatus = document.querySelector("#gallery-status");
    var galleryEmpty = document.querySelector("#gallery-empty");
    var albumCards = Array.prototype.slice.call(galleryGrid.querySelectorAll(".gallery-card"));

    // Ignore capitals, spaces and punctuation so "dutch mill" finds "Dutchmill"
    // and "gumps" finds "Gump's". The image description carries the brand and
    // venue, the heading carries the event name.
    var plain = function (text) { return text.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, ""); };
    var haystacks = albumCards.map(function (card) {
      var img = card.querySelector("img");
      var title = card.querySelector("h3");
      return plain((img ? img.alt : "") + " " + (title ? title.textContent : ""));
    });

    var filterAlbums = function () {
      var words = gallerySearch.value.split(/\s+/).map(plain).filter(Boolean);
      var searching = words.length > 0;
      var shown = [];

      albumCards.forEach(function (card, i) {
        var match = words.every(function (word) { return haystacks[i].indexOf(word) !== -1; });
        card.hidden = !match;
        card.classList.remove("solo");
        if (match) shown.push(card);
      });

      // The newest-card feature layouts assume the full list; drop them while filtering.
      galleryGrid.classList.toggle("is-filtered", searching);
      // On two columns an odd count would leave a card on its own at the left.
      if (searching && shown.length % 2 === 1) shown[shown.length - 1].classList.add("solo");

      galleryEmpty.hidden = !searching || shown.length > 0;
      galleryStatus.textContent = searching && shown.length > 0
        ? shown.length + " of " + albumCards.length + " albums"
        : "";
    };

    gallerySearch.addEventListener("input", filterAlbums);
  }

  /* City map --------------------------------------------------------------*/
  var mapEl = document.querySelector("#map");
  if (mapEl && window.L) {
    // Coordinates looked up directly on Google Maps for each event's real venue.
    // Only events that have actually happened are shown (iso <= today, not postponed).
    var allMapPins = [
      { name: "Start Better with DBD (Drop by Dough)", date: "Jul 12", iso: "2026-07-12", lat: 13.726133, lng: 100.5435577 },
      { name: "Pace and Pour x Pacamara", date: "Jul 19", iso: "2026-07-19", lat: 13.7242117, lng: 100.5375355 },
      { name: "DNA City Quest", date: "Jul 25", iso: "2026-07-25", lat: 13.8074639, lng: 100.5592531 },
      { name: "Balenciaga x Matcha People", date: "Aug 1", iso: "2026-08-01", lat: 13.7829368, lng: 100.5429587 },
      { name: "Friends of Sunday", date: "Aug 2", iso: "2026-08-02", lat: 13.7880061, lng: 100.5417107 },
      { name: "Fuel Your Energy", date: "Aug 8", iso: "2026-08-08", lat: 13.7501309, lng: 100.5614717 },
      { name: "Every Miles Together", date: "Aug 9", iso: "2026-08-09", lat: 13.7809696, lng: 100.5495164 },
      { name: "Hyrox Thailand — Cheer Squad", date: "Aug 14–16", iso: "2026-08-14", lat: 13.7245214, lng: 100.5589244 },
      { name: "A.B.C | Shades in Motion", date: "Aug 23", iso: "2026-08-23", lat: 13.7510766, lng: 100.5319527 },
      { name: "A.B.C | Run Smart, Life Easy", date: "Aug 30", iso: "2026-08-30", lat: 13.719161, lng: 100.5227116 },
      { name: "ABC x On Run Hub Opening", date: "Sep 5", iso: "2026-09-05", lat: 13.7455974, lng: 100.5276033 },
      { name: "A.B.C Followed by DNA Vol.2", date: "Sep 5", iso: "2026-09-05", lat: 13.723062, lng: 100.5284921 },
      { name: "ABC x Makro RakMakRuntothePro", date: "Sep 13", iso: "2026-09-13", lat: 13.7097744, lng: 100.5353689 },
      { name: "A.B.C x Dutchmill", date: "Oct 3", iso: "2026-10-03", lat: 13.7584478, lng: 100.5344687 },
      { name: "A.B.C x Sunnies", date: "Oct 17", iso: "2026-10-17", lat: 13.7287601, lng: 100.5375563 },
      { name: "A.B.C x MG Rally", area: "Phetchaburi", date: "Oct 17–18", iso: "2026-10-17", lat: 13.0957579, lng: 99.9688636 },
      { name: "Sushi in Motion", date: "Oct 23", iso: "2026-10-23", lat: 13.7439979, lng: 100.5413947 },
      { name: "A.B.C x Emily's | City Stride and Shred", date: "Oct 24", iso: "2026-10-24", lat: 13.7283702, lng: 100.5811107 },
      { name: "A.B.C x Terry | The Answer for Better Start", date: "Oct 31", iso: "2026-10-31", lat: 13.7169821, lng: 100.5320319 },
      { name: "Nescafe Run KKC", area: "Khon Kaen", date: "Nov 8", iso: "2026-11-08", lat: 16.432153, lng: 102.8235572 },
      { name: "A.B.C x Baytong Chicken Rice | Run for Rice", date: "Nov 8", iso: "2026-11-08", lat: 13.7081891, lng: 100.5431632 },
      { name: "Pocari Sweat Trail", area: "Chiang Mai", date: "Nov 14–15", iso: "2026-11-14", lat: 18.8267708, lng: 98.961488 },
      { name: "MG Pet Conference", date: "Nov 21", iso: "2026-11-21", lat: 13.7460882, lng: 100.5920521 },
      { name: "A.B.C x Breeze | Dare to Sweat", date: "Nov 22", iso: "2026-11-22", lat: 13.7265493, lng: 100.5460656 },
      { name: "A.B.C x rnrn BANGKOK EDITION", date: "Dec 6", iso: "2026-12-06", lat: 13.7462793, lng: 100.5326779 },
      { name: "A.B.C x Gump's Cross | Unforgettable Miles", date: "Dec 13", iso: "2026-12-13", lat: 13.7161149, lng: 100.5067641 },
      { name: "A.B.C x MG x XYZ | A Holiday Run", area: "Chiang Mai", date: "Dec 26", iso: "2026-12-26", lat: 18.7983944, lng: 98.97118 }
    ];

    var nowForMap = new Date();
    var todayForMap = nowForMap.getFullYear() + "-" +
      ("0" + (nowForMap.getMonth() + 1)).slice(-2) + "-" +
      ("0" + nowForMap.getDate()).slice(-2);

    var mapPins = allMapPins.filter(function (p) {
      return p.iso <= todayForMap && !p.postponed;
    });

    var statEvents = document.querySelector("#stat-events");
    var statLocations = document.querySelector("#stat-locations");
    if (statEvents) statEvents.textContent = mapPins.length;
    if (statLocations) {
      var uniqueSpots = {};
      mapPins.forEach(function (p) { uniqueSpots[p.lat + "," + p.lng] = true; });
      statLocations.textContent = Object.keys(uniqueSpots).length;
    }

    var bangkokCenter = [13.74, 100.53];
    // Zoom buttons sit bottom-left so they don't cover the event card.
    var cityMap = L.map(mapEl, { scrollWheelZoom: false, zoomControl: false }).setView(bangkokCenter, 12);
    L.control.zoom({ position: "bottomleft" }).addTo(cityMap);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    }).addTo(cityMap);

    var mapPinIcon = L.divIcon({
      className: "",
      html: '<div style="width:14px;height:14px;border-radius:50%;background:#e0f700;border:2px solid #050505;box-shadow:0 0 0 2px #e0f700;"></div>',
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    });

    // A pin shares its date with an entry in `events` below; the title only
    // matters when two events fell on the same day.
    var eventForPin = function (pin) {
      var sameDay = events.filter(function (ev) { return ev.date === pin.iso; });
      if (sameDay.length < 2) return sameDay[0];
      // Ignore capitals, punctuation and emoji, and allow the title to run longer.
      var plain = function (text) { return text.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, ""); };
      return sameDay.filter(function (ev) { return plain(ev.title).indexOf(plain(pin.name)) === 0; })[0];
    };

    // Built when the popup opens, so the event data is already loaded by then.
    var pinCard = function (pin) {
      var ev = eventForPin(pin);
      var add = function (parent, tag, className, text) {
        var el = document.createElement(tag);
        el.className = className;
        if (text) el.textContent = text;
        parent.appendChild(el);
        return el;
      };

      var card = document.createElement("div");
      card.className = "pin-card";
      if (ev && ev.image) {
        var img = add(card, "img", "pin-cover");
        img.src = ev.image;
        img.alt = "";
      }
      var info = add(card, "div", "pin-info");
      add(info, "div", "popup-title", pin.name);
      add(info, "div", "popup-date", pin.date);
      if (ev) {
        if (ev.location) add(info, "div", "popup-place", ev.location);
        var more = add(info, "button", "pin-more", "View event");
        more.type = "button";
        more.addEventListener("click", function () { openModal(ev); });
      }
      return card;
    };

    var placedPins = [];
    mapPins.forEach(function (e) {
      var marker = L.marker([e.lat, e.lng], { icon: mapPinIcon, title: e.name }).addTo(cityMap)
        .bindPopup(function () { return pinCard(e); }, { minWidth: 220, maxWidth: 260 });
      placedPins.push({ pin: e, marker: marker });
    });

    function kmFromBangkok(lat, lng) {
      var rad = Math.PI / 180;
      var dLat = (lat - bangkokCenter[0]) * rad;
      var dLng = (lng - bangkokCenter[1]) * rad;
      var a = Math.pow(Math.sin(dLat / 2), 2) +
        Math.cos(bangkokCenter[0] * rad) * Math.cos(lat * rad) * Math.pow(Math.sin(dLng / 2), 2);
      return 2 * 6371 * Math.asin(Math.sqrt(a));
    }

    var jumpRow = document.querySelector("#map-jump");
    var farPins = placedPins.filter(function (p) { return kmFromBangkok(p.pin.lat, p.pin.lng) > 60; });
    if (jumpRow && farPins.length) {
      var chips = [];
      var addChip = function (label, onClick) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "map-chip";
        chip.textContent = label;
        chip.addEventListener("click", function () {
          chips.forEach(function (c) { c.classList.toggle("active", c === chip); });
          onClick();
        });
        jumpRow.appendChild(chip);
        chips.push(chip);
        return chip;
      };

      var homeChip = addChip("Bangkok", function () {
        cityMap.closePopup();
        cityMap.flyTo(bangkokCenter, 12);
      });
      homeChip.classList.add("active");

      farPins.forEach(function (p) {
        addChip(p.pin.area || p.pin.name, function () {
          cityMap.once("moveend", function () { p.marker.openPopup(); });
          cityMap.flyTo([p.pin.lat, p.pin.lng], 11);
        });
      });
    }
  }

  /* Event data -------------------------------------------------------- */
  var events = [
    {
      date: "2026-07-12",
      title: "Start Better with DBD (Drop by Dough)",
      location: "Drop by Dough, Lumpini",
      image: "images/gallery/start-better-dbd.avif",
      links: [
        { label: "View Route ↗", url: "https://www.google.com/maps/dir/King+Rama+VI+Monument,+192+Rama+IV+Rd,+Lumphini,+Pathum+Wan,+Bangkok+10330/ITF+Tower,+Si+Lom+Rd,+Suriya+Wong,+Bang+Rak,+Bangkok+10500/%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%AA%E0%B8%B2%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B0%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%8A%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B8%99%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%B5+(%E0%B9%80%E0%B8%9F%E0%B8%AA+2)+PGGH%2BX22,+Suriya+Wong,+Bang+Rak,+Bangkok+10500/King+Power+Mahanakhon,+114+Naradhiwas+Rajanagarindra+Rd,+Si+Lom,+Bang+Rak,+Bangkok+10500/Sathorn+Square,+98+N+Sathon+Rd,+Si+Lom,+Bang+Rak,+Bangkok+10500/DROP+BY+DOUGH+at+Lumpini+Park+6%2F6+N+Sathon+Rd,+%E0%B8%AA%E0%B8%B5%E0%B8%A5%E0%B8%A1+Bang+Rak,+Bangkok+10500/@13.7254413,100.534802,16.25z" },
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1Azj0vqJYztH7HufiOd5-_EzqEMXbgMdt" },
        { label: "Event Page ↗", url: "https://luma.com/df6akw26" }
      ]
    },
    {
      date: "2026-07-19",
      title: "Pace and Pour x Pacamara",
      time: "4 KM Run",
      location: "Pacamara Coffee Roasters, North Sathorn",
      image: "images/gallery/pace-and-pour.jpg",
      links: [
        { label: "View Route ↗", url: "https://www.google.com/maps?geocode=FTRq0QAdvxT-BSl5kNMXAJ_iMDEgCQr7fNavDw%3D%3D;FeR30QAdXg_-BSmP-CfWQp_iMDFjjn2mXckOeg%3D%3D;FXd00QAdzvj9BSkzlu7aLJ_iMDEbXJCarYkB9w%3D%3D;FVVn0QAdC9j9BSmLuAvY0ZjiMDGXh9XhLGxx0g%3D%3D;FXlW0QAd2Nr9BSnVljKha5niMDHkJsT2z3Cchw%3D%3D;FTtj0QAdD_n9BSkH7fL84Z_iMDHkBlM9SUseTg%3D%3D;FTRq0QAdvxT-BSl5kNMXAJ_iMDEgCQr7fNavDw%3D%3D&daddr=H.O.P.+coffee+bar+Sala+Daeng+Road,+Si+Lom,+Bang+Rak,+Bangkok+to:Bangkok+Bank+Head+Office,+Bangkok+Bank,+Si+Lom+Road,+Si+Lom,+Bang+Rak,+Bangkok+to:Chong+Ko+(Halal),+Pramuan+Road,+Si+Lom,+Bang+Rak,+Bangkok+to:Roots+at+Sathon+South+Sathon+Road,+Yan+Nawa,+Sathon,+Bangkok+to:100,+N,+30-100/33,+19th+Floor,+Marco,+%E0%B8%AA%E0%B8%B2%E0%B8%97%E0%B8%A3%E0%B8%99%E0%B8%84%E0%B8%A3%E0%B8%97%E0%B8%B2%E0%B8%A7%E0%B9%80%E0%B8%A7%E0%B8%AD%E0%B8%A3%E0%B9%8C+Sathon+Thani+Road,+Si+Lom,+Bang+Rak,+Bangkok+to:Pacamara+Coffee+Roasters+North+Sathorn,+North+Sathon+Road,+Si+Lom,+Bang+Rak,+Bangkok&saddr=Pacamara+Coffee+Roasters+North+Sathorn,+18+N+Sathon+Rd,+Si+Lom,+Bang+Rak,+Bangkok+10500&dirflg=w" },
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1gYhyEOc1rUY7tA9LuL-6HI-jS94Dz4FD" },
        { label: "Event Page ↗", url: "https://luma.com/vhd78fg9" }
      ]
    },
    {
      date: "2026-07-25",
      title: "DNA CITY QUEST",
      location: "S-Oasis",
      image: "images/gallery/dna-city-quest.jpg",
      links: [
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1YJIEJXVBOGdv_LuDA2oc2gVUU7CEPxtJ?usp=sharing" },
        { label: "Event Page ↗", url: "https://luma.com/qeqxs54l" }
      ]
    },
    {
      date: "2026-08-01",
      title: "Balenciaga x Matcha People",
      location: "Matcha People",
      time: "6:30 - 8:00 AM",
      image: "images/gallery/balenciaga-matchapeople-poster.avif",
      links: [
        { label: "View Route ↗", url: "https://www.google.com/maps/dir/ROCCA+BKK,+57+Soi+Phahon+Yothin+11,+Phaya+Thai,+Bangkok+10400/Giffarine+Clinic,+17+Rama+VI+Rd,+Phaya+Thai,+Bangkok+10400/Chaiwat+Hardware+store,+100,+3-4+Rama+VI+Soi+30,+Phaya+Thai,+Bangkok+10400/Toom's+Kitchen+OV,+6+Soi+King+Chamnan+Aksorn,+Phaya+Thai,+Bangkok+10400/ROCCA+BKK,+57+Soi+Phahon+Yothin+11,+Phaya+Thai,+Bangkok+10400/@13.784384,100.5346025,16z" },
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1WvDbbJqSbPaymOBFU7jhs5YP68C3wnAH" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1CxAN_IySbwrnQrLxttvkrWSt1mvvvcsn" },
        { label: "Event Page ↗", url: "https://luma.com/64t8p8sk" }
      ]
    },
    {
      date: "2026-08-02",
      title: "Friends of Sunday",
      location: "Casa Rocca",
      time: "4 KM Run",
      image: "images/gallery/friends-of-sunday-poster.avif",
      links: [
        { label: "View Route ↗", url: "https://www.google.com/maps/dir/ROCCA+BKK,+57+Soi+Phahon+Yothin+11,+Phaya+Thai,+Bangkok+10400/Giffarine+Clinic,+17+Rama+VI+Rd,+Phaya+Thai,+Bangkok+10400/Chaiwat+Hardware+store,+100,+3-4+Rama+VI+Soi+30,+Phaya+Thai,+Bangkok+10400/Toom's+Kitchen+OV,+6+Soi+King+Chamnan+Aksorn,+Phaya+Thai,+Bangkok+10400/ROCCA+BKK,+57+Soi+Phahon+Yothin+11,+Phaya+Thai,+Bangkok+10400/@13.784336,100.5346052,16z" },
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1VAmrw1scLvwxcBBHUNCZzzay4LogR4qL" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1F4lZeQOdS-wDL-pG5nDxh-DyrfEfsovb" },
        { label: "Event Page ↗", url: "https://luma.com/bdz79mrp" }
      ]
    },
    {
      date: "2026-08-08",
      title: "FUEL YOUR ENERGY",
      location: "Crossfit Arena",
      time: "3:00 - 6:00 PM · Hyrox Simulation",
      image: "images/gallery/fuel-your-energy-poster.avif",
      links: [
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1dYD7HIsD42np_nC_ED1PcNqeQeEXNH4X" },
        { label: "Event Page ↗", url: "https://luma.com/t5sepyhq" }
      ]
    },
    {
      date: "2026-08-09",
      title: "EVERY MILES TOGETHER",
      location: "Beaker and Bitter",
      image: "images/gallery/every-miles-together.avif",
      links: [
        { label: "View Route ↗", url: "https://www.google.com/maps?geocode=FepH0gAdjEP-BSlp3Jwzd53iMDHP9mZwYoIt4A%3D%3D;FbZi0gAdxED-BSnVC6SUHZziMDGI-y6aB_s5bQ%3D%3D;FQZk0gAdqTv-BSl1ulRacZ3iMDH_S8j76Jrk0Q%3D%3D;FV9Q0gAduSr-BSkzWPsg0J3iMDG8VfjgALBhBQ%3D%3D;FZM70gAd3yz-BSmDN8lntZ_iMDFqcqaokd6RDA%3D%3D;FWIn0gAdlyb-BSnHkBVeAJ_iMDHrujRBN8kCcQ%3D%3D;FepH0gAdjEP-BSlp3Jwzd53iMDHP9mZwYoIt4A%3D%3D&daddr=%E0%B8%98%E0%B8%99%E0%B8%B2%E0%B8%84%E0%B8%B2%E0%B8%A3%E0%B8%AD%E0%B8%AD%E0%B8%A1%E0%B8%AA%E0%B8%B4%E0%B8%99+%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%83%E0%B8%AB%E0%B8%8D%E0%B9%88+Phahonyothin+Road,+Samsen+Nai,+Phaya+Thai,+Bangkok+to:1349+Four+Legs+Mala,+8+Phahonyothin+Rd,+Phaya+Thai,+Bangkok+10400+to:GUMP%E2%80%99s+Ari+Community+Space,+Aree+4th+North,+Phaya+Thai,+Bangkok+to:PEARL+Bangkok,+Phahonyothin+Road,+Phaya+Thai,+Bangkok+to:BTS+Sanam+Pao,+Phahonyothin+Road,+Samsen+Nai,+Phaya+Thai,+Bangkok+to:Beaker+and+Bitter,+Sai+Lom+1st+Alley,+Samsen+Nai,+Phaya+Thai,+Bangkok&saddr=Beaker+and+Bitter,+4+Sai+Lom+1+Alley,+Samsen+Nai,+Phaya+Thai,+Bangkok+10400&dirflg=w" },
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1w4RmDru2btvMOxqjxTeho6PzvDglWrua" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1Ive6i5XbuVZqfELrTu6W_KTm4A8cUWzR" },
        { label: "Event Page ↗", url: "https://luma.com/b2amy4w5" }
      ]
    },
    {
      date: "2026-08-14",
      endDate: "2026-08-16",
      title: "Hyrox Thailand — Cheer Squad",
      location: "Hyrox Thailand",
      links: [
        { label: "Cheering — come support the ABC squad!", status: "Cheering", url: "#", tbc: true }
      ]
    },
    {
      date: "2026-08-23",
      title: "A.B.C | SHADES IN MOTION",
      location: "Hollywood Street",
      time: "6:30 - 8:30 AM",
      image: "images/gallery/shades-in-motion.avif",
      links: [
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1QfK-o6R4dXBvuilgRxHgLyklLuOt-RHM" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1LTUl6b7JuQth2w4746RxCDGwXc0PLJWu" },
        { label: "Event Page ↗", url: "https://luma.com/e704c1z1" }
      ]
    },
    {
      date: "2026-08-30",
      title: "A.B.C | RUN SMART, LIFE EASY 🚙",
      location: "Roots at Sathorn",
      time: "6:15 - 9:30 AM · 4 KM",
      image: "images/gallery/run-smart-life-easy.jpg",
      links: [
        { label: "Luma On! ↗", url: "https://luma.com/0jioz3dn" },
        { label: "View Album ↗", url: "https://drive.google.com/drive/u/0/folders/18VrNHl_avQL5sT9ZvaEgV4SBKZxNLp0x" },
        { label: "View Route ↗", url: "https://www.google.com/maps?geocode=FY9W0QAdONv9BQ%3D%3D;FQNb0QAdbfv9BSllDOsHNp_iMDErRND5DeAjQQ%3D%3D;FfJ50QAdKOr9BSmX5-6a0ZjiMDFOuUIDvDqmAg%3D%3D;FXtl0QAd3s39BSm1_LUSzZjiMDGxSiSj-MvWGQ%3D%3D;FXlW0QAd2Nr9BSnVljKha5niMDHkJsT2z3Cchw%3D%3D&daddr=Chong+Nonsi+Canal+Park,+58+Naradhiwas+Rajanagarindra+Rd,+Thung+Maha+Mek,+Sathon,+Bangkok+10120,+Thailand+to:Somboon+Seafood,+%E0%B8%96%E0%B8%99%E0%B8%99+%E0%B8%AA%E0%B8%B8%E0%B8%A3%E0%B8%A7%E0%B8%87%E0%B8%A8%E0%B9%8C+Suriya+Wong,+Bang+Rak,+Bangkok,+Thailand+to:Revo+Bangkok,+Silom+Rd,+Si+Lom,+Bang+Rak,+Bangkok,+Thailand+to:Roots+at+Sathon+South+Sathon+Road,+Yan+Nawa,+Sathon,+Bangkok,+Thailand&saddr=13.7191830,100.5228080&dirflg=w" }
      ]
    },
    {
      date: "2026-09-05",
      title: "A.B.C FOLLOWED BY DNA VOL.2 🥛",
      location: "Just A Drink Maybe",
      image: "images/gallery/dna-vol2-poster.jpg",
      links: [
        { label: "Luma On! ↗", url: "https://luma.com/k7ztc2w9" },
        { label: "View Route ↗", url: "https://www.google.com/maps?geocode=FbZl0QAdbPH9BSmx7KPeq5_iMDF_xK6-XnoZ8w%3D%3D;FZV20QAdoe39BSlj0ksRCZniMDFmKTdCNZiSyw%3D%3D;FQx50QAdtL39BSlzKacExZjiMDEAYNFEG-Fp3g%3D%3D;FS9v0QAdRsH9BSlx0brd2pjiMDGCrSkRBkmDdQ%3D%3D;Fc5j0QAdysP9BSktFwR6BpniMDGXCCpCp-Kz9A%3D%3D;FVhq0QAdpdv9BSmfJezl0ZjiMDHEBRGWJakNmA%3D%3D;FbZl0QAdbPH9BSmx7KPeq5_iMDF_xK6-XnoZ8w%3D%3D&daddr=PGGH+X22+%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%AA%E0%B8%B2%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B0%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%8A%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B8%99%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%B5+(%E0%B9%80%E0%B8%9F%E0%B8%AA+2)+Suriya+Wong,+Bang+Rak,+Bangkok+10500+++to:%E0%B9%84%E0%B8%9B%E0%B8%A3%E0%B8%A9%E0%B8%93%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B9%84%E0%B8%97%E0%B8%A2+%E0%B8%AA%E0%B8%B2%E0%B8%82%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%A3%E0%B8%B1%E0%B8%81+Charoen+Krung+32+Alley,+Bang+Rak,+Bangkok+++to:MaLet%27s+Cafe+%26+Coffee+Roastery,+1222+%E0%B8%96.+%E0%B9%80%E0%B8%88%E0%B8%A3%E0%B8%B4%E0%B8%8D%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87+Bang+Rak,+Bangkok+10500+++to:%E0%B8%84%E0%B8%A3%E0%B8%B1%E0%B8%A7%E0%B8%9E%E0%B8%A3%E0%B8%97%E0%B8%B4%E0%B8%9E%E0%B8%A2%E0%B9%8C+%E0%B8%9C%E0%B8%B1%E0%B8%94%E0%B9%84%E0%B8%97%E0%B8%A2%E0%B8%A3%E0%B8%AA%E0%B9%80%E0%B8%94%E0%B9%87%E0%B8%94+Soi+Charoen+Krung+49,+Suriya+Wong,+Bang+Rak,+Bangkok+++to:%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%A8%E0%B8%A3%E0%B8%B5%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%AD%E0%B8%B8%E0%B8%A1%E0%B8%B2%E0%B9%80%E0%B8%97%E0%B8%A7%E0%B8%B5+(%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%81%E0%B8%82%E0%B8%81)+Pan+Road,+Bang+Rak,+Bangkok+++to:Just+A+Drink+Maybe+-+Bagel+Coffee+Shop,+Soi+Sueksa+Witthaya,+Si+Lom,+Bang+Rak,+Bangkok&saddr=Just+A+Drink+Maybe+-+Bagel+Coffee+Shop,+Soi+Sueksa+Witthaya,+Si+Lom,+Bang+Rak,+Bangkok&dirflg=w" },
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1gZZTC5GzRehFXXeJvFEBXKH1cqTAm2ci" }
      ]
    },
    {
      date: "2026-09-05",
      title: "ABC x On Run Hub Opening Event",
      location: "Thephasadin Stadium",
      links: [
        { label: "Invited", status: "Invited", url: "#", tbc: true },
        { label: "View Location ↗", url: "https://maps.app.goo.gl/vaR2r3FLn9nHGkWb7" }
      ]
    },
    {
      date: "2026-09-13",
      title: "ABC x Makro RakMakRuntothePro",
      location: "Makro Sathorn",
      links: [
        { label: "App Makro PRO ↗", status: "App Makro PRO ↗", url: "https://makro.moniostudio.com/Main.aspx" }
      ]
    },
    {
      date: "2026-10-03",
      title: "A.B.C x Dutchmill",
      location: "PAAK Phayathai",
      image: "images/gallery/dutchmill-run-to-the-shelf.jpg",
      links: [
        { label: "Luma On! ↗", url: "https://luma.com/wzoplkre" },
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1SKX2lgHjSs1RhTvFuvtUsOTNq8GADAFU" }
      ]
    },
    {
      date: "2026-10-17",
      title: "A.B.C x Sunnies",
      location: "Dusit Central Park",
      image: "images/gallery/sunnies-run-poster.jpg",
      links: [
        { label: "Luma On! ↗", url: "https://luma.com/abe0nfk4" },
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1K7FWrJCCQ6NUxmgB1gJzn4JbHirxdXcg?usp=sharing" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1oOqOJ2LzqhYe-mWqlHMUSrGMPQW-Ey2z" }
      ]
    },
    {
      date: "2026-10-17",
      endDate: "2026-10-18",
      title: "A.B.C x MG Rally",
      location: "Phetchaburi",
      image: "images/gallery/mg-rally-cover.jpg",
      links: [
        { label: "Invited", status: "Invited", url: "#", tbc: true },
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1cYlMv_wsV9eARZ1kotEy0RHQJTRV-Zdf" }
      ]
    },
    {
      date: "2026-10-23",
      title: "Sushi in Motion",
      location: "Gaysorn Amarin",
      image: "images/gallery/sushi-in-motion.avif",
      links: [
        { label: "View Album ↗", url: "https://drive.google.com/drive/folders/1sqU41S1NAVpgx-wUxcPMagTb0sKTK47A" }
      ]
    },
    {
      date: "2026-10-24",
      title: "A.B.C x Emily's | City Stride and Shred",
      location: "Marche Thonglor",
      links: [
        { label: "To be Announced", url: "#", tbc: true }
      ]
    },
    {
      date: "2026-10-31",
      title: "A.B.C x Terry | The Answer for Better Start",
      location: "Crunch x Pan Bagels",
      image: "images/gallery/terry-better-start.jpg",
      links: [
        { label: "View Album ↗", status: "View Album ↗", url: "https://drive.google.com/drive/folders/1dSgOT5gZbavMinPZ4WpfbiU9_SkEI1Zv" }
      ]
    },
    {
      date: "2026-11-08",
      title: "Nescafe Run KKC",
      location: "Khon Kaen",
      links: [
        { label: "Invited", status: "Invited", url: "#", tbc: true }
      ]
    },
    {
      date: "2026-11-08",
      title: "A.B.C x Baytong Chicken Rice | Run for Rice",
      location: "Nanglinchee",
      image: "images/gallery/baytong-run-for-rice.jpg",
      links: [
        { label: "View Album ↗", status: "View Album ↗", url: "https://drive.google.com/drive/folders/1ZG8j-i429OBQWOi52TmrEuTjPxYvoAAY" }
      ]
    },
    {
      date: "2026-11-14",
      endDate: "2026-11-15",
      title: "Pocari Sweat Trail",
      location: "Chiang Mai",
      links: [
        { label: "Joined", status: "Joined", url: "#", tbc: true }
      ]
    },
    {
      date: "2026-11-21",
      title: "MG Pet Conference",
      location: "Hund Haus",
      image: "images/gallery/mg-pet-conference.jpg",
      links: [
        { label: "View Album ↗", status: "View Album ↗", url: "https://drive.google.com/drive/folders/1yH6Q3mqyRi7_sRLfEvPSDCSnf-ZE0jtB" }
      ]
    },
    {
      date: "2026-11-22",
      title: "A.B.C x Breeze | Dare to Sweat",
      location: "The Wireless Club",
      image: "images/gallery/breeze-dare-to-sweat.jpg",
      links: [
        { label: "Luma On! ↗", url: "https://luma.com/9h6yo2er" },
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1QrEnLbST9ijsMXaUdvhJezhgMRXnH-ic" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/17cTGTIfYVjPCWw-XAEBXeoDEPrSOrjDu" }
      ]
    },
    {
      date: "2026-12-06",
      title: "A.B.C x rnrn BANGKOK EDITION",
      location: "Siam Center",
      image: "images/gallery/rnrn-bangkok-edition.jpg",
      links: [
        { label: "View Album 1 ↗", url: "https://drive.google.com/drive/folders/1Hp_fvs7zPzIB3Yyer7OvqDh7BAJKh8r0" },
        { label: "View Album 2 ↗", url: "https://drive.google.com/drive/folders/1aBcbt-bzdFm3FoSTII5Sifq2mTU1AAdT" }
      ]
    },
    {
      date: "2026-12-13",
      title: "A.B.C x Gump's Cross | Unforgettable Miles",
      location: "Gump's Cross",
      image: "images/gallery/gumps-cross-unforgettable-miles.jpg",
      links: [
        { label: "View Album ↗", status: "View Album ↗", url: "https://photos.app.goo.gl/hUyZYjj9mLaCyw4K7" }
      ]
    },
    {
      date: "2026-12-26",
      title: "A.B.C x MG x XYZ | A Holiday Run",
      location: "Graph Ground, Chiang Mai",
      image: "images/gallery/mg-xyz-holiday-run.jpg",
      links: [
        { label: "To be Announced", url: "#", tbc: true }
      ]
    }
  ];

  /* Calendar ------------------------------------------------------------ */
  var monthLabel = document.querySelector("#cal-month-label");
  var daysContainer = document.querySelector("#cal-days");
  var prevBtn = document.querySelector("#cal-prev");
  var nextBtn = document.querySelector("#cal-next");

  var viewDate = new Date();
  viewDate.setDate(1);

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toISODate(year, monthIndex, day) {
    return year + "-" + pad(monthIndex + 1) + "-" + pad(day);
  }

  function isPast(dateStr) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateStr + "T00:00:00") <= today;
  }

  var now = new Date();
  var todayISO = toISODate(now.getFullYear(), now.getMonth(), now.getDate());

  function renderCalendar() {
    if (!daysContainer) return;

    var year = viewDate.getFullYear();
    var month = viewDate.getMonth();

    monthLabel.textContent = viewDate.toLocaleString("en-US", { month: "long", year: "numeric" });
    daysContainer.innerHTML = "";

    var firstWeekday = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();

    for (var i = 0; i < firstWeekday; i++) {
      var blank = document.createElement("div");
      blank.className = "cal-day";
      daysContainer.appendChild(blank);
    }

    var _loop = function (d) {
      var cell = document.createElement("div");
      cell.className = "cal-day in-month";

      var numEl = document.createElement("span");
      numEl.className = "day-num";
      numEl.textContent = d;
      cell.appendChild(numEl);

      var iso = toISODate(year, month, d);

      if (iso === todayISO) {
        cell.classList.add("today");
      }

      var dayEvents = events.filter(function (e) {
        var end = e.endDate || e.date;
        return iso >= e.date && iso <= end;
      });

      if (dayEvents.length) {
        var upcoming = !isPast(iso);
        cell.classList.add("has-event", upcoming ? "upcoming" : "past");

        dayEvents.forEach(function (ev) {
          var labelEl = document.createElement("span");
          labelEl.className = "day-label";
          labelEl.textContent = ev.title;
          labelEl.addEventListener("click", function (e) {
            e.stopPropagation();
            openModal(ev);
          });
          cell.appendChild(labelEl);
        });

        cell.addEventListener("click", function () {
          openModal(dayEvents[0]);
        });
      }

      daysContainer.appendChild(cell);
    };

    for (var d = 1; d <= daysInMonth; d++) {
      _loop(d);
    }
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", function () {
      viewDate.setMonth(viewDate.getMonth() - 1);
      renderCalendar();
    });

    nextBtn.addEventListener("click", function () {
      viewDate.setMonth(viewDate.getMonth() + 1);
      renderCalendar();
    });
  }

  renderCalendar();

  /* Upcoming events list -------------------------------------------------*/
  var upcomingList = document.querySelector("#upcoming-list");

  function renderUpcoming() {
    if (!upcomingList) return;

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var todayISO = toISODate(today.getFullYear(), today.getMonth(), today.getDate());

    var upcoming = events
      .filter(function (e) { return e.date > todayISO; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });

    upcomingList.innerHTML = "";

    var greeting = document.querySelector("#year-end");
    var showGreeting = !!greeting && todayISO <= "2027-01-05";
    if (greeting) greeting.hidden = !showGreeting;

    // The "sign-up link posted here" note makes no sense under an empty list
    var listNote = document.querySelector("#upcoming-note");
    if (listNote) listNote.hidden = !upcoming.length;

    if (!upcoming.length) {
      // The greeting stands in for the empty message while it is up
      if (!showGreeting) upcomingList.innerHTML = '<p class="note-text">No upcoming events posted yet — check back soon.</p>';
      return;
    }

    // Once any event has a cover, every row keeps the slot so the columns stay aligned
    var showCovers = upcoming.some(function (e) { return e.image; });

    upcoming.forEach(function (event) {
      var row = document.createElement("div");
      row.className = showCovers ? "event-row has-cover" : "event-row";

      var startObj = new Date(event.date + "T00:00:00");
      var dayLabel = String(startObj.getDate());
      if (event.endDate) {
        var endObj = new Date(event.endDate + "T00:00:00");
        dayLabel = startObj.getDate() + "–" + endObj.getDate();
      }
      var monthLabelText = startObj.toLocaleString("en-US", { month: "short" }).toUpperCase();

      var ctaLink = (event.links || [])[0];
      var ctaHTML = "";
      if (ctaLink) {
        if (ctaLink.tbc) {
          var tbcBtnClass = ctaLink.solid ? "btn btn-solid" : "btn btn-tbc" + tbcColorClass(ctaLink.status);
          ctaHTML = '<a href="#" class="' + tbcBtnClass + '" data-tbc="1">' + (ctaLink.status || "TBA") + '</a>';
        } else {
          ctaHTML = '<a href="' + ctaLink.url + '" target="_blank" rel="noopener" class="btn btn-solid">' + (ctaLink.status || "Luma On! ↗") + '</a>';
        }
      }

      var dayClass = event.endDate ? "day range" : "day";

      var coverHTML = "";
      if (showCovers) {
        coverHTML = event.image
          ? '<div class="event-cover"><img src="' + event.image + '" alt="' + event.title + '"></div>'
          : '<div class="event-cover empty"><img src="images/logo-transparent.png" alt=""></div>';
      }

      row.innerHTML =
        '<div class="date-block"><div class="' + dayClass + '">' + dayLabel + '</div><div class="month">' + monthLabelText + '</div></div>' +
        coverHTML +
        '<div class="event-info"><h3>' + event.title + '</h3><p class="meta">' + (event.location || "Details coming soon") + '</p></div>' +
        ctaHTML;

      row.addEventListener("click", function (e) {
        var link = e.target.closest("a");
        if (link && link.classList.contains("btn-tbc")) {
          e.preventDefault();
          openModal(event);
          return;
        }
        if (link) return;
        openModal(event);
      });

      upcomingList.appendChild(row);
    });
  }

  renderUpcoming();

  /* Event detail modal ---------------------------------------------------*/
  var modal = document.querySelector("#event-modal");
  var modalClose = document.querySelector("#modal-close");
  var modalImage = document.querySelector("#modal-image");
  var modalTag = document.querySelector("#modal-tag");
  var modalTitle = document.querySelector("#modal-title");
  var modalDate = document.querySelector("#modal-date");
  var modalTime = document.querySelector("#modal-time");
  var modalLocation = document.querySelector("#modal-location");
  var modalLinks = document.querySelector("#modal-links");

  function openModal(event) {
    if (!modal) return;
    var upcoming = !isPast(event.date);

    modalTag.textContent = upcoming ? "Upcoming" : "Past Event";

    if (event.image) {
      modalImage.src = event.image;
      modalImage.alt = event.title;
      modalImage.style.display = "block";
    } else {
      modalImage.style.display = "none";
    }

    modalTitle.textContent = event.title;

    var dateObj = new Date(event.date + "T00:00:00");
    var dateText = "📅 " + dateObj.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    if (event.endDate) {
      var endObj = new Date(event.endDate + "T00:00:00");
      dateText = "📅 " + dateObj.toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " – " + endObj.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    }
    modalDate.textContent = dateText;
    modalTime.textContent = event.time ? "🕓 " + event.time : "";
    modalTime.style.display = event.time ? "block" : "none";
    modalLocation.textContent = event.location ? "📍 " + event.location : "";
    modalLocation.style.display = event.location ? "block" : "none";

    modalLinks.innerHTML = "";
    (event.links || []).forEach(function (link, i) {
      var a = document.createElement("a");
      a.href = link.url;
      a.textContent = link.label;
      if (link.tbc) {
        a.className = link.solid ? "btn btn-solid" : "btn btn-tbc" + tbcColorClass(link.status);
        a.addEventListener("click", function (e) { e.preventDefault(); });
      } else {
        a.target = "_blank";
        a.rel = "noopener";
        a.className = "btn" + (i === 0 ? " btn-solid" : "");
      }
      modalLinks.appendChild(a);
    });

    modal.classList.add("open");
  }

  function closeModal() {
    if (modal) modal.classList.remove("open");
  }

  if (modal && modalClose) {
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  /* Partners: tier 3 scrolls sideways as one endless strip ------------------*/
  var tier3 = document.querySelector(".partner-tier.tier-3");
  if (tier3 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var tier3Items = Array.prototype.slice.call(tier3.children);
    var marqueeTrack = document.createElement("div");
    marqueeTrack.className = "marquee-track";
    tier3Items.forEach(function (item) { marqueeTrack.appendChild(item); });
    tier3Items.forEach(function (item) {
      var copy = item.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      marqueeTrack.appendChild(copy);
    });
    tier3.appendChild(marqueeTrack);
    tier3.classList.add("is-marquee");
  }

  /* Fullscreen video lightbox --------------------------------------------*/
  var videoThumbs = document.querySelectorAll(".video-thumb");
  var videoModal = document.querySelector("#video-modal");
  var videoModalClose = document.querySelector("#video-modal-close");
  var videoModalIframe = document.querySelector("#video-modal-iframe");

  function openVideoModal(ytId) {
    if (!videoModal) return;
    videoModalIframe.src = "https://www.youtube.com/embed/" + ytId + "?vq=hd1080&rel=0&autoplay=1";
    videoModal.classList.add("open");
  }

  function closeVideoModal() {
    if (!videoModal) return;
    videoModal.classList.remove("open");
    videoModalIframe.src = "";
  }

  if (videoThumbs.length && videoModal) {
    videoThumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        openVideoModal(thumb.getAttribute("data-yt"));
      });
    });
    videoModalClose.addEventListener("click", closeVideoModal);
    videoModal.addEventListener("click", function (e) {
      if (e.target === videoModal) closeVideoModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeVideoModal();
    });
  }

});
