/* Trailo — translations (i18n).
   Four languages: en (English, default), id (Bahasa Indonesia),
   pt (Português, Brasil), es (Español, neutro da América Latina).
   Every user-facing string lives here. Lookups fall back to English,
   then to the key itself — the UI never renders empty or broken.
   Hunt-list items are keyed by the `key` field in data.js; the stored
   game keeps the English text/hint as a fallback, so saves made before
   languages existed still render. Pure functions only (no DOM, no
   localStorage inside the lookup path) so this file is unit-testable
   in Node; getLang/setLang guard localStorage for the browser. */
(function (root) {
  "use strict";
  var SUPPORTED = ["en", "id", "pt", "es"];
  var DEFAULT_LANG = "en";
  var LANG_KEY = "trailo-lang";

  var LANGS = {
    en: { label: "English", native: "English" },
    id: { label: "Bahasa Indonesia", native: "Bahasa Indonesia" },
    pt: { label: "Português (Brasil)", native: "Português" },
    es: { label: "Español", native: "Español" }
  };

  function normalizeLang(v) {
    if (typeof v === "string" && SUPPORTED.indexOf(v) !== -1) return v;
    return DEFAULT_LANG;
  }
  function getLang() {
    try {
      if (typeof localStorage !== "undefined") return normalizeLang(localStorage.getItem(LANG_KEY));
    } catch (e) { /* private mode etc. — fall through */ }
    return DEFAULT_LANG;
  }
  function setLang(l) {
    var lang = normalizeLang(l);
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(LANG_KEY, lang);
    } catch (e) { /* ignore */ }
    return lang;
  }
  function fill(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? String(vars[k]) : "{" + k + "}";
    });
  }
  // t(key, lang, vars): English fallback, then the key itself.
  function t(key, lang, vars) {
    lang = normalizeLang(lang);
    var entry = STRINGS[key];
    if (!entry) return key;
    var s = entry[lang] || entry.en || key;
    return fill(s, vars);
  }

  var STRINGS = {
    "app.title": {
      en: "Trailo — Outdoor Scavenger Hunt",
      id: "Trailo — Berburu Harta di Luar Ruangan",
      pt: "Trailo — Caça ao Tesouro ao Ar Livre",
      es: "Trailo — Búsqueda del Tesoro al Aire Libre"
    },
    "app.description": {
      en: "A new outdoor scavenger hunt for your group, ready in ten seconds. No accounts, no servers, fully offline.",
      id: "Perburuan harta baru di luar ruangan untuk kelompokmu, siap dalam sepuluh detik. Tanpa akun, tanpa server, sepenuhnya luring.",
      pt: "Uma nova caça ao tesouro ao ar livre para o seu grupo, pronta em dez segundos. Sem contas, sem servidores, totalmente off-line.",
      es: "Una nueva búsqueda del tesoro al aire libre para tu grupo, lista en diez segundos. Sin cuentas, sin servidores, totalmente sin conexión."
    },
    "home.tagline": {
      en: "A new outdoor scavenger hunt for your group, ready in ten seconds.",
      id: "Perburuan harta baru di luar ruangan untuk kelompokmu, siap dalam sepuluh detik.",
      pt: "Uma nova caça ao tesouro ao ar livre para o seu grupo, pronta em dez segundos.",
      es: "Una nueva búsqueda del tesoro al aire libre para tu grupo, lista en diez segundos."
    },
    "home.how": {
      en: "How it works",
      id: "Cara bermain",
      pt: "Como funciona",
      es: "Cómo funciona"
    },
    "home.step1": {
      en: "1. Pick a place and age group — you get a list of 12 things to find.",
      id: "1. Pilih tempat dan kelompok umur — kamu mendapat daftar 12 hal yang harus dicari.",
      pt: "1. Escolha um lugar e uma faixa etária — você recebe uma lista de 12 coisas para encontrar.",
      es: "1. Elige un lugar y un grupo de edad — recibirás una lista de 12 cosas para encontrar."
    },
    "home.step2": {
      en: "2. Split into teams. Race the clock and snap a photo of each find.",
      id: "2. Bagi menjadi beberapa tim. Berlomba dengan waktu dan foto setiap temuan.",
      pt: "2. Dividam-se em equipes. Corram contra o relógio e fotografem cada achado.",
      es: "2. Divídanse en equipos. Corran contra el reloj y fotografíen cada hallazgo."
    },
    "home.step3": {
      en: "3. When time is up, the group votes on any disputed finds.",
      id: "3. Saat waktu habis, kelompok memberikan suara untuk temuan yang diperdebatkan.",
      pt: "3. Quando o tempo acaba, o grupo vota nos achados contestados.",
      es: "3. Cuando se acabe el tiempo, el grupo vota sobre los hallazgos en disputa."
    },
    "home.step4": {
      en: "4. Most finds wins. No accounts, no servers — everything stays on this phone, even offline.",
      id: "4. Temuan terbanyak menang. Tanpa akun, tanpa server — semua tetap di HP ini, bahkan saat luring.",
      pt: "4. Quem encontrar mais, vence. Sem contas, sem servidores — tudo fica neste celular, mesmo off-line.",
      es: "4. Gana quien encuentre más. Sin cuentas, sin servidores — todo queda en este teléfono, incluso sin conexión."
    },
    "home.start": {
      en: "Start a hunt",
      id: "Mulai berburu",
      pt: "Começar a caça",
      es: "Comenzar la búsqueda"
    },
    "home.resume": {
      en: "Resume saved hunt",
      id: "Lanjutkan perburuan tersimpan",
      pt: "Continuar a caça salva",
      es: "Continuar la búsqueda guardada"
    },
    "home.free": {
      en: "Free. No sign-up. Works offline.",
      id: "Gratis. Tanpa daftar. Bisa dipakai luring.",
      pt: "Grátis. Sem cadastro. Funciona off-line.",
      es: "Gratis. Sin registro. Funciona sin conexión."
    },
    "footer.text": {
      en: "Trailo — built from the DECA “go” idea (31c51a0f). All data stays on your device.",
      id: "Trailo — dibuat dari ide “go” DECA (31c51a0f). Semua data tetap di perangkatmu.",
      pt: "Trailo — criado a partir da ideia “go” da DECA (31c51a0f). Todos os dados ficam no seu aparelho.",
      es: "Trailo — creado a partir de la idea “go” de DECA (31c51a0f). Todos los datos quedan en tu dispositivo."
    },
    "setup.title": {
      en: "Set up your hunt",
      id: "Siapkan perburuanmu",
      pt: "Prepare sua caça",
      es: "Prepara tu búsqueda"
    },
    "setup.place": {
      en: "1. Where are you?",
      id: "1. Di mana kamu berada?",
      pt: "1. Onde você está?",
      es: "1. ¿Dónde estás?"
    },
    "setup.age": {
      en: "2. Who is playing?",
      id: "2. Siapa yang bermain?",
      pt: "2. Quem vai jogar?",
      es: "2. ¿Quién juega?"
    },
    "setup.teams": {
      en: "3. Teams (2–4)",
      id: "3. Tim (2–4)",
      pt: "3. Equipes (2–4)",
      es: "3. Equipos (2–4)"
    },
    "setup.addTeam": {
      en: "+ Add team",
      id: "+ Tambah tim",
      pt: "+ Adicionar equipe",
      es: "+ Agregar equipo"
    },
    "setup.duration": {
      en: "4. How long?",
      id: "4. Berapa lama?",
      pt: "4. Por quanto tempo?",
      es: "4. ¿Cuánto tiempo?"
    },
    "setup.begin": {
      en: "Begin the hunt",
      id: "Mulai berburu",
      pt: "Começar a caça",
      es: "Comenzar la búsqueda"
    },
    "setup.back": {
      en: "Back",
      id: "Kembali",
      pt: "Voltar",
      es: "Atrás"
    },
    "setup.removeTeam": {
      en: "Remove team",
      id: "Hapus tim",
      pt: "Remover equipe",
      es: "Eliminar equipo"
    },
    "setup.teamName": {
      en: "Team {n} name",
      id: "Nama tim {n}",
      pt: "Nome da equipe {n}",
      es: "Nombre del equipo {n}"
    },
    "team.number": {
      en: "Team {n}",
      id: "Tim {n}",
      pt: "Equipe {n}",
      es: "Equipo {n}"
    },
    "team.red": {
      en: "Team Red",
      id: "Tim Merah",
      pt: "Equipe Vermelha",
      es: "Equipo Rojo"
    },
    "team.blue": {
      en: "Team Blue",
      id: "Tim Biru",
      pt: "Equipe Azul",
      es: "Equipo Azul"
    },
    "team.green": {
      en: "Team Green",
      id: "Tim Hijau",
      pt: "Equipe Verde",
      es: "Equipo Verde"
    },
    "team.orange": {
      en: "Team Orange",
      id: "Tim Oranye",
      pt: "Equipe Laranja",
      es: "Equipo Naranja"
    },
    "duration.quick": {
      en: "Quick game",
      id: "Permainan cepat",
      pt: "Jogo rápido",
      es: "Juego rápido"
    },
    "duration.classic": {
      en: "Classic",
      id: "Klasik",
      pt: "Clássico",
      es: "Clásico"
    },
    "duration.long": {
      en: "Long adventure",
      id: "Petualangan panjang",
      pt: "Aventura longa",
      es: "Aventura larga"
    },
    "hunt.pause": {
      en: "⏸ Pause",
      id: "⏸ Jeda",
      pt: "⏸ Pausar",
      es: "⏸ Pausa"
    },
    "hunt.resume": {
      en: "▶ Resume",
      id: "▶ Lanjut",
      pt: "▶ Continuar",
      es: "▶ Continuar"
    },
    "hunt.endEarly": {
      en: "End hunt now",
      id: "Akhiri sekarang",
      pt: "Encerrar a caça",
      es: "Terminar ahora"
    },
    "hunt.saveExit": {
      en: "Save & exit to home",
      id: "Simpan & kembali ke beranda",
      pt: "Salvar e voltar ao início",
      es: "Guardar y volver al inicio"
    },
    "hunt.found": {
      en: "{n} / 12 found",
      id: "{n} / 12 ditemukan",
      pt: "{n} / 12 encontrados",
      es: "{n} / 12 encontrados"
    },
    "hunt.meta": {
      en: "{place} · {age} · {minutes} minutes · {teams} teams",
      id: "{place} · {age} · {minutes} menit · {teams} tim",
      pt: "{place} · {age} · {minutes} minutos · {teams} equipes",
      es: "{place} · {age} · {minutes} minutos · {teams} equipos"
    },
    "hunt.noPhoto": {
      en: "No photo — needs a group vote",
      id: "Tanpa foto — perlu suara kelompok",
      pt: "Sem foto — precisa do voto do grupo",
      es: "Sin foto — necesita el voto del grupo"
    },
    "hunt.addPhoto": {
      en: "📸 Add photo",
      id: "📸 Tambah foto",
      pt: "📸 Adicionar foto",
      es: "📸 Agregar foto"
    },
    "hunt.retakePhoto": {
      en: "📸 Retake photo",
      id: "📸 Foto ulang",
      pt: "📸 Tirar outra foto",
      es: "📸 Tomar otra foto"
    },
    "hunt.removePhoto": {
      en: "Remove photo",
      id: "Hapus foto",
      pt: "Remover foto",
      es: "Eliminar foto"
    },
    "hunt.markFound": {
      en: "Mark as found",
      id: "Tandai ditemukan",
      pt: "Marcar como encontrado",
      es: "Marcar como encontrado"
    },
    "hunt.markNotFound": {
      en: "Mark as not found",
      id: "Tandai belum ditemukan",
      pt: "Marcar como não encontrado",
      es: "Marcar como no encontrado"
    },
    "hunt.markAria": {
      en: "Mark {item}",
      id: "Tandai {item}",
      pt: "Marcar {item}",
      es: "Marcar {item}"
    },
    "hunt.unmarkAria": {
      en: "Unmark {item}",
      id: "Batalkan tanda {item}",
      pt: "Desmarcar {item}",
      es: "Desmarcar {item}"
    },
    "hunt.photoAlt": {
      en: "Photo proof for {item}",
      id: "Bukti foto untuk {item}",
      pt: "Foto como prova de {item}",
      es: "Foto como prueba de {item}"
    },
    "hunt.started": {
      en: "Hunt started — good luck! 🧭",
      id: "Perburuan dimulai — semoga berhasil! 🧭",
      pt: "Caça começada — boa sorte! 🧭",
      es: "¡Búsqueda iniciada — buena suerte! 🧭"
    },
    "hunt.timesUp": {
      en: "Time's up! Time to vote together. ⏰",
      id: "Waktu habis! Saatnya memberikan suara bersama. ⏰",
      pt: "Tempo esgotado! Hora de votar juntos. ⏰",
      es: "¡Tiempo agotado! Hora de votar juntos. ⏰"
    },
    "camera.title": {
      en: "Photo: {item}",
      id: "Foto: {item}",
      pt: "Foto: {item}",
      es: "Foto: {item}"
    },
    "camera.zoom": {
      en: "🔍 Zoom",
      id: "🔍 Zoom",
      pt: "🔍 Zoom",
      es: "🔍 Zoom"
    },
    "camera.snap": {
      en: "📸 Snap photo",
      id: "📸 Ambil foto",
      pt: "📸 Tirar foto",
      es: "📸 Tomar foto"
    },
    "camera.cancel": {
      en: "Cancel",
      id: "Batal",
      pt: "Cancelar",
      es: "Cancelar"
    },
    "camera.upload": {
      en: "Or upload a photo",
      id: "Atau unggah foto",
      pt: "Ou envie uma foto",
      es: "O sube una foto"
    },
    "camera.note": {
      en: "Photos are shrunk to fit on your phone and never leave this device.",
      id: "Foto diperkecil agar muat di HP-mu dan tidak pernah keluar dari perangkat ini.",
      pt: "As fotos são reduzidas para caber no seu celular e nunca saem deste aparelho.",
      es: "Las fotos se reducen para caber en tu teléfono y nunca salen de este dispositivo."
    },
    "camera.notReady": {
      en: "Camera is not ready yet — try again in a second.",
      id: "Kamera belum siap — coba lagi sebentar lagi.",
      pt: "A câmera ainda não está pronta — tente novamente em um segundo.",
      es: "La cámara aún no está lista — inténtalo de nuevo en un segundo."
    },
    "camera.unavailable": {
      en: "Camera not available here ({err}). Use “Or upload a photo” below — it works everywhere.",
      id: "Kamera tidak tersedia di sini ({err}). Gunakan “Atau unggah foto” di bawah — itu selalu bisa dipakai.",
      pt: "Câmera indisponível aqui ({err}). Use “Ou envie uma foto” abaixo — funciona em qualquer lugar.",
      es: "La cámara no está disponible aquí ({err}). Usa “O sube una foto” abajo — funciona en todas partes."
    },
    "camera.noSupport": {
      en: "This browser has no camera support. Use “Or upload a photo” below — it works everywhere.",
      id: "Browser ini tidak mendukung kamera. Gunakan “Atau unggah foto” di bawah — itu selalu bisa dipakai.",
      pt: "Este navegador não tem suporte a câmera. Use “Ou envie uma foto” abaixo — funciona em qualquer lugar.",
      es: "Este navegador no admite cámara. Usa “O sube una foto” abajo — funciona en todas partes."
    },
    "camera.saved": {
      en: "Photo saved. 📸",
      id: "Foto tersimpan. 📸",
      pt: "Foto salva. 📸",
      es: "Foto guardada. 📸"
    },
    "camera.notImage": {
      en: "That file is not an image.",
      id: "File itu bukan gambar.",
      pt: "Esse arquivo não é uma imagem.",
      es: "Ese archivo no es una imagen."
    },
    "camera.cantReadPhoto": {
      en: "Could not read that photo.",
      id: "Foto itu tidak bisa dibaca.",
      pt: "Não foi possível ler essa foto.",
      es: "No se pudo leer esa foto."
    },
    "camera.cantReadFile": {
      en: "Could not read that file.",
      id: "File itu tidak bisa dibaca.",
      pt: "Não foi possível ler esse arquivo.",
      es: "No se pudo leer ese archivo."
    },
    "camera.zoomFallback": {
      en: "Camera zoom is not available — using digital zoom instead.",
      id: "Zoom kamera tidak tersedia — memakai zoom digital.",
      pt: "O zoom da câmera não está disponível — usando zoom digital.",
      es: "El zoom de la cámara no está disponible — usando zoom digital."
    },
    "vote.title": {
      en: "🗳️ Vote board",
      id: "🗳️ Papan suara",
      pt: "🗳️ Quadro de votação",
      es: "🗳️ Tablero de votación"
    },
    "vote.intro": {
      en: "Time's up! Look at every find together. Tap <strong>Dispute</strong> on any find you doubt, then vote 👍 or 👎. A find counts when the group says yes — a photo counts as strong evidence, so a tie goes to the photo.",
      id: "Waktu habis! Lihat semua temuan bersama. Ketuk <strong>Sanggah</strong> pada temuan yang kamu ragukan, lalu beri suara 👍 atau 👎. Sebuah temuan dihitung jika kelompok setuju — foto adalah bukti kuat, jadi jika seri, foto yang menentukan.",
      pt: "Tempo esgotado! Olhem todos os achados juntos. Toque em <strong>Contestar</strong> em qualquer achado que você duvide e vote 👍 ou 👎. Um achado vale quando o grupo diz sim — a foto é uma prova forte, então, em caso de empate, a foto decide.",
      es: "¡Tiempo agotado! Miren todos los hallazgos juntos. Toca <strong>Impugnar</strong> en cualquier hallazgo que dudes y luego vota 👍 o 👎. Un hallazgo cuenta cuando el grupo dice que sí — la foto es una prueba fuerte, así que en caso de empate, la foto decide."
    },
    "vote.rule": {
      en: "Rule: photo + no dispute = counts. No photo = needs a group vote. Disputed: more 👍 than 👎 counts; more 👎 rejects; a tie counts only with a photo.",
      id: "Aturan: foto + tanpa sanggahan = dihitung. Tanpa foto = perlu suara kelompok. Disanggah: 👍 lebih banyak dari 👎 dihitung; 👎 lebih banyak ditolak; seri dihitung hanya jika ada foto.",
      pt: "Regra: foto + sem contestação = vale. Sem foto = precisa do voto do grupo. Contestado: mais 👍 do que 👎 vale; mais 👎 rejeita; empate só vale com foto.",
      es: "Regla: foto + sin impugnación = cuenta. Sin foto = necesita el voto del grupo. Impugnado: más 👍 que 👎 cuenta; más 👎 rechaza; el empate solo cuenta con foto."
    },
    "vote.counting": {
      en: "{team}  —  {n} / 12 counting so far",
      id: "{team}  —  {n} / 12 dihitung sejauh ini",
      pt: "{team}  —  {n} / 12 contando até agora",
      es: "{team}  —  {n} / 12 contando hasta ahora"
    },
    "vote.noFinds": {
      en: "No finds yet — nothing to vote on.",
      id: "Belum ada temuan — tidak ada yang perlu dipilih.",
      pt: "Ainda não há achados — nada para votar.",
      es: "Aún no hay hallazgos — nada que votar."
    },
    "vote.counts": {
      en: "✓ Counts",
      id: "✓ Dihitung",
      pt: "✓ Vale",
      es: "✓ Cuenta"
    },
    "vote.rejected": {
      en: "✕ Rejected",
      id: "✕ Ditolak",
      pt: "✕ Rejeitado",
      es: "✕ Rechazado"
    },
    "vote.needsVote": {
      en: "Needs a vote",
      id: "Perlu suara",
      pt: "Precisa de voto",
      es: "Necesita voto"
    },
    "vote.noPhoto": {
      en: "No photo attached.",
      id: "Tidak ada foto terlampir.",
      pt: "Nenhuma foto anexada.",
      es: "Sin foto adjunta."
    },
    "vote.dispute": {
      en: "⚠ Dispute this find",
      id: "⚠ Sanggah temuan ini",
      pt: "⚠ Contestar este achado",
      es: "⚠ Impugnar este hallazgo"
    },
    "vote.removeDispute": {
      en: "↩ Remove dispute",
      id: "↩ Batalkan sanggahan",
      pt: "↩ Remover contestação",
      es: "↩ Quitar impugnación"
    },
    "vote.yes": {
      en: "👍 Yes, it counts",
      id: "👍 Ya, dihitung",
      pt: "👍 Sim, vale",
      es: "👍 Sí, cuenta"
    },
    "vote.no": {
      en: "👎 No, reject it",
      id: "👎 Tidak, tolak",
      pt: "👎 Não, rejeita",
      es: "👎 No, recházalo"
    },
    "vote.yourVote": {
      en: "your vote: {vote}",
      id: "suaramu: {vote}",
      pt: "seu voto: {vote}",
      es: "tu voto: {vote}"
    },
    "vote.seeResults": {
      en: "See the results",
      id: "Lihat hasil",
      pt: "Ver os resultados",
      es: "Ver los resultados"
    },
    "results.wins": {
      en: "{team} wins!",
      id: "{team} menang!",
      pt: "{team} venceu!",
      es: "¡{team} ganó!"
    },
    "results.score": {
      en: "{n} of 12 finds counted.",
      id: "{n} dari 12 temuan dihitung.",
      pt: "{n} de 12 achados contados.",
      es: "{n} de 12 hallazgos contados."
    },
    "results.tieNote": {
      en: "It was a tie on finds — decided by who finished first.",
      id: "Seri dalam jumlah temuan — ditentukan oleh siapa yang selesai lebih dulu.",
      pt: "Houve empate nos achados — o desempate foi quem terminou primeiro.",
      es: "Hubo un empate en hallazgos — se decidió por quién terminó primero."
    },
    "results.standings": {
      en: "Standings",
      id: "Klasemen",
      pt: "Classificação",
      es: "Clasificación"
    },
    "results.highlights": {
      en: "Photo highlights",
      id: "Foto terbaik",
      pt: "Fotos em destaque",
      es: "Fotos destacadas"
    },
    "results.noPhotos": {
      en: "No photos from counting finds — snap photos during the hunt to see them here.",
      id: "Tidak ada foto dari temuan yang dihitung — ambil foto saat berburu untuk melihatnya di sini.",
      pt: "Sem fotos dos achados contados — tire fotos durante a caça para vê-las aqui.",
      es: "No hay fotos de los hallazgos contados — toma fotos durante la búsqueda para verlas aquí."
    },
    "results.playAgain": {
      en: "Play again (same place)",
      id: "Main lagi (tempat sama)",
      pt: "Jogar de novo (mesmo lugar)",
      es: "Jugar de nuevo (mismo lugar)"
    },
    "results.newHunt": {
      en: "New hunt",
      id: "Perburuan baru",
      pt: "Nova caça",
      es: "Nueva búsqueda"
    },
    "results.thRank": {
      en: "#",
      id: "#",
      pt: "#",
      es: "#"
    },
    "results.thTeam": {
      en: "Team",
      id: "Tim",
      pt: "Equipe",
      es: "Equipo"
    },
    "results.thFinds": {
      en: "Finds",
      id: "Temuan",
      pt: "Achados",
      es: "Hallazgos"
    },
    "results.thDisputes": {
      en: "Disputes",
      id: "Sanggahan",
      pt: "Contestações",
      es: "Impugnaciones"
    },
    "storage.full": {
      en: "Storage is full — oldest photos were removed to keep playing.",
      id: "Penyimpanan penuh — foto tertua dihapus agar permainan bisa lanjut.",
      pt: "Armazenamento cheio — as fotos mais antigas foram removidas para continuar jogando.",
      es: "Almacenamiento lleno — se eliminaron las fotos más antiguas para seguir jugando."
    },
    "storage.saveFail": {
      en: "Could not save (storage full). Photos stay only for this session.",
      id: "Tidak bisa menyimpan (penyimpanan penuh). Foto hanya tersimpan untuk sesi ini.",
      pt: "Não foi possível salvar (armazenamento cheio). As fotos ficam só nesta sessão.",
      es: "No se pudo guardar (almacenamiento lleno). Las fotos quedan solo para esta sesión."
    }
  };

  var PLACES = {
    park: {
      name: { en: "Park", id: "Taman", pt: "Parque", es: "Parque" },
      desc: { en: "Trees, paths, grass and birds", id: "Pohon, jalan setapak, rumput, dan burung", pt: "Árvores, caminhos, grama e pássaros", es: "Árboles, senderos, pasto y aves" }
    },
    campsite: {
      name: { en: "Campsite", id: "Bumi perkemahan", pt: "Acampamento", es: "Campamento" },
      desc: { en: "Tents, fire rings and forest floor", id: "Tenda, lingkaran api, dan lantai hutan", pt: "Barracas, fogueiras e chão de floresta", es: "Carpas, fogatas y suelo de bosque" }
    },
    garden: {
      name: { en: "Garden", id: "Kebun", pt: "Jardim", es: "Jardín" },
      desc: { en: "Flowers, vegetables and busy insects", id: "Bunga, sayuran, dan serangga yang sibuk", pt: "Flores, legumes e insetos atarefados", es: "Flores, verduras e insectos atareados" }
    },
    beach: {
      name: { en: "Beach", id: "Pantai", pt: "Praia", es: "Playa" },
      desc: { en: "Sand, shells, waves and rock pools", id: "Pasir, kerang, ombak, dan kolam karang", pt: "Areia, conchas, ondas e poças de maré", es: "Arena, conchas, olas y pozas de marea" }
    }
  };

  var AGES = {
    "5-8": {
      label: { en: "Kids 5–8", id: "Anak 5–8", pt: "Crianças 5–8", es: "Niños 5–8" },
      desc: { en: "Simple, concrete things to spot", id: "Hal sederhana dan konkret untuk ditemukan", pt: "Coisas simples e concretas para encontrar", es: "Cosas simples y concretas para encontrar" }
    },
    "9-12": {
      label: { en: "Kids 9–12", id: "Anak 9–12", pt: "Crianças 9–12", es: "Niños 9–12" },
      desc: { en: "A little trickier, needs a good look", id: "Sedikit lebih sulit, perlu pengamatan yang baik", pt: "Um pouco mais difícil, precisa de um bom olhar", es: "Un poco más difícil, hay que mirar bien" }
    },
    "teen": {
      label: { en: "Teens & Adults", id: "Remaja & Dewasa", pt: "Adolescentes e Adultos", es: "Adolescentes y Adultos" },
      desc: { en: "Observations and details", id: "Pengamatan dan detail", pt: "Observações e detalhes", es: "Observaciones y detalles" }
    },
    "mixed": {
      label: { en: "Mixed Family", id: "Keluarga Campuran", pt: "Família Mista", es: "Familia Mixta" },
      desc: { en: "Fun for every age together", id: "Seru untuk semua umur bersama", pt: "Diversão para todas as idades juntas", es: "Diversión para todas las edades juntas" }
    }
  };

  var COLORS = {
    Red: { en: "Red", id: "Merah", pt: "Vermelho", es: "Rojo" },
    Blue: { en: "Blue", id: "Biru", pt: "Azul", es: "Azul" },
    Green: { en: "Green", id: "Hijau", pt: "Verde", es: "Verde" },
    Orange: { en: "Orange", id: "Oranye", pt: "Laranja", es: "Naranja" }
  };

  var DURATIONS = {
    15: { sub: { en: "Quick game", id: "Permainan cepat", pt: "Jogo rápido", es: "Juego rápido" } },
    20: { sub: { en: "Classic", id: "Klasik", pt: "Clássico", es: "Clásico" } },
    30: { sub: { en: "Long adventure", id: "Petualangan panjang", pt: "Aventura longa", es: "Aventura larga" } }
  };

  // Hunt-item translations, keyed by the `key` field in data.js.
  // English repeats the canonical text/hint from data.js so every
  // language resolves from this one table.
  var ITEMS = {
    "park-yellow-flower": {
      text: { en: "A yellow flower", id: "Bunga kuning", pt: "Uma flor amarela", es: "Una flor amarilla" },
      hint: { en: "Look near the grass or flower beds.", id: "Cari di dekat rumput atau bedeng bunga.", pt: "Procure perto da grama ou dos canteiros.", es: "Busca cerca del pasto o de los canteros." }
    },
    "park-smooth-round-stone": {
      text: { en: "A smooth round stone", id: "Batu bulat yang halus", pt: "Uma pedra lisa e redonda", es: "Una piedra lisa y redonda" },
      hint: { en: "Check the paths and edges.", id: "Periksa jalan setapak dan tepinya.", pt: "Olhe nos caminhos e nas bordas.", es: "Busca en los senderos y en los bordes." }
    },
    "park-leaf-bigger-than-your-hand": {
      text: { en: "A leaf bigger than your hand", id: "Daun yang lebih besar dari tanganmu", pt: "Uma folha maior que a sua mão", es: "Una hoja más grande que tu mano" },
      hint: { en: "Compare it with your palm.", id: "Bandingkan dengan telapak tanganmu.", pt: "Compare com a palma da sua mão.", es: "Compárala con la palma de tu mano." }
    },
    "park-feather": {
      text: { en: "A feather", id: "Bulu burung", pt: "Uma pena", es: "Una pluma" },
      hint: { en: "Birds leave them on the grass.", id: "Burung menjatuhkannya di atas rumput.", pt: "Os pássaros deixam penas na grama.", es: "Las aves las dejan sobre el pasto." }
    },
    "park-tree-with-rough-bark": {
      text: { en: "A tree with rough bark", id: "Pohon dengan kulit kayu yang kasar", pt: "Uma árvore com casca áspera", es: "Un árbol de corteza áspera" },
      hint: { en: "Run your hand over the trunk.", id: "Usapkan tanganmu ke batang pohon.", pt: "Passe a mão no tronco.", es: "Pasa la mano por el tronco." }
    },
    "park-bench-to-sit-on": {
      text: { en: "A bench to sit on", id: "Bangku untuk duduk", pt: "Um banco para sentar", es: "Un banco para sentarse" },
      hint: { en: "Somewhere to rest your legs.", id: "Tempat untuk mengistirahatkan kaki.", pt: "Um lugar para descansar as pernas.", es: "Un lugar para descansar las piernas." }
    },
    "park-bug-with-six-legs": {
      text: { en: "A bug with six legs", id: "Serangga berkaki enam", pt: "Um inseto de seis pernas", es: "Un bicho de seis patas" },
      hint: { en: "Ants and beetles count. Look, don't touch.", id: "Semut dan kumbang dihitung. Lihat saja, jangan sentuh.", pt: "Formigas e besouros valem. Olhe, não toque.", es: "Las hormigas y los escarabajos valen. Mira, no toques." }
    },
    "park-something-that-makes-a-shadow": {
      text: { en: "Something that makes a shadow", id: "Sesuatu yang membuat bayangan", pt: "Algo que faz sombra", es: "Algo que haga sombra" },
      hint: { en: "Trees, fences, even you.", id: "Pohon, pagar, bahkan dirimu sendiri.", pt: "Árvores, cercas, até você.", es: "Árboles, cercas, hasta tú." }
    },
    "park-puddle-or-wet-patch": {
      text: { en: "A puddle or wet patch", id: "Genangan air atau bercak basah", pt: "Uma poça ou mancha molhada", es: "Un charco o una mancha mojada" },
      hint: { en: "After rain, or near a tap.", id: "Setelah hujan, atau di dekat keran.", pt: "Depois da chuva, ou perto de uma torneira.", es: "Después de la lluvia, o cerca de un grifo." }
    },
    "park-sign-with-words-on-it": {
      text: { en: "A sign with words on it", id: "Papan dengan tulisan", pt: "Uma placa com palavras", es: "Un letrero con palabras" },
      hint: { en: "Park rules, names, directions.", id: "Peraturan taman, nama, atau petunjuk arah.", pt: "Regras do parque, nomes, direções.", es: "Reglas del parque, nombres, direcciones." }
    },
    "park-path-that-splits-in-two": {
      text: { en: "A path that splits in two", id: "Jalan yang bercabang dua", pt: "Um caminho que se divide em dois", es: "Un sendero que se divide en dos" },
      hint: { en: "Where do the two ways go?", id: "Ke mana kedua jalan itu menuju?", pt: "Para onde vão os dois caminhos?", es: "¿Adónde van los dos caminos?" }
    },
    "park-something-red-in-nature": {
      text: { en: "Something red in nature", id: "Sesuatu yang merah di alam", pt: "Algo vermelho na natureza", es: "Algo rojo en la naturaleza" },
      hint: { en: "A berry, a flower, a leaf.", id: "Buah beri, bunga, atau daun.", pt: "Uma frutinha, uma flor, uma folha.", es: "Una baya, una flor, una hoja." }
    },
    "park-pinecone-or-seed-pod": {
      text: { en: "A pinecone or seed pod", id: "Biji pinus atau polong biji", pt: "Uma pinha ou vagem de sementes", es: "Una piña o una vaina de semillas" },
      hint: { en: "Under the big trees.", id: "Di bawah pohon-pohon besar.", pt: "Debaixo das árvores grandes.", es: "Debajo de los árboles grandes." }
    },
    "park-bird-singing-or-calling": {
      text: { en: "A bird singing or calling", id: "Burung yang bernyanyi atau berkicau", pt: "Um pássaro cantando ou chamando", es: "Un ave cantando o llamando" },
      hint: { en: "Listen first, then look up.", id: "Dengarkan dulu, lalu lihat ke atas.", pt: "Escute primeiro, depois olhe para cima.", es: "Escucha primero, luego mira hacia arriba." }
    },
    "park-leaf-with-a-hole-in-it": {
      text: { en: "A leaf with a hole in it", id: "Daun yang berlubang", pt: "Uma folha com um furo", es: "Una hoja con un agujero" },
      hint: { en: "Something has been nibbling.", id: "Ada yang sudah menggigitnya.", pt: "Alguém andou mordiscando.", es: "Algo ha estado mordisqueándola." }
    },
    "park-stick-shaped-like-a-letter": {
      text: { en: "A stick shaped like a letter", id: "Ranting berbentuk huruf", pt: "Um graveto em forma de letra", es: "Una ramita en forma de letra" },
      hint: { en: "Y, V, L — any letter counts.", id: "Y, V, L — huruf apa saja dihitung.", pt: "Y, V, L — qualquer letra vale.", es: "Y, V, L — cualquier letra vale." }
    },
    "park-white-fluffy-dandelion": {
      text: { en: "A white fluffy dandelion", id: "Bunga dandelion putih yang lembut", pt: "Um dente-de-leão branco e fofo", es: "Un diente de león blanco y esponjoso" },
      hint: { en: "Make a wish, then photograph it.", id: "Buat permohonan, lalu foto.", pt: "Faça um pedido e depois fotografe.", es: "Pide un deseo y luego fotografíalo." }
    },
    "park-something-that-smells-nice": {
      text: { en: "Something that smells nice", id: "Sesuatu yang berbau harum", pt: "Algo com cheiro bom", es: "Algo que huela bien" },
      hint: { en: "Flowers, fresh grass, rain.", id: "Bunga, rumput segar, hujan.", pt: "Flores, grama fresca, chuva.", es: "Flores, pasto fresco, lluvia." }
    },
    "park-animal-home": {
      text: { en: "An animal home", id: "Rumah hewan", pt: "A casa de um animal", es: "La casa de un animal" },
      hint: { en: "A nest, a burrow, a hole in a tree.", id: "Sarang, liang, atau lubang di pohon.", pt: "Um ninho, uma toca, um buraco numa árvore.", es: "Un nido, una madriguera, un hueco en un árbol." }
    },
    "park-mushroom-or-fungus": {
      text: { en: "A mushroom or fungus", id: "Jamur", pt: "Um cogumelo", es: "Un hongo" },
      hint: { en: "Look only, never touch or eat.", id: "Lihat saja, jangan sentuh atau makan.", pt: "Só olhe, nunca toque nem coma.", es: "Solo mira, nunca toques ni comas." }
    },
    "park-reflection-in-water": {
      text: { en: "A reflection in water", id: "Pantulan di air", pt: "Um reflexo na água", es: "Un reflejo en el agua" },
      hint: { en: "A puddle or pond can mirror the sky.", id: "Genangan atau kolam bisa memantulkan langit.", pt: "Uma poça ou lago pode espelhar o céu.", es: "Un charco o un estanque puede reflejar el cielo." }
    },
    "park-three-different-leaf-shapes": {
      text: { en: "Three different leaf shapes", id: "Tiga bentuk daun yang berbeda", pt: "Três formatos diferentes de folha", es: "Tres formas diferentes de hoja" },
      hint: { en: "Round, pointy, jagged — find three.", id: "Bulat, runcing, bergerigi — cari tiga.", pt: "Redonda, pontuda, serrilhada — ache três.", es: "Redonda, puntiaguda, dentada — encuentra tres." }
    },
    "park-piece-of-bark-that-fell-off": {
      text: { en: "A piece of bark that fell off", id: "Sepotong kulit kayu yang jatuh", pt: "Um pedaço de casca caída", es: "Un trozo de corteza caída" },
      hint: { en: "On the ground near a trunk.", id: "Di tanah dekat batang pohon.", pt: "No chão, perto de um tronco.", es: "En el suelo, cerca de un tronco." }
    },
    "park-something-that-moves-in-the-wind": {
      text: { en: "Something that moves in the wind", id: "Sesuatu yang bergerak tertiup angin", pt: "Algo que se move com o vento", es: "Algo que se mueva con el viento" },
      hint: { en: "Leaves, grass, a flag.", id: "Daun, rumput, bendera.", pt: "Folhas, grama, uma bandeira.", es: "Hojas, pasto, una bandera." }
    },
    "campsite-tent-peg-or-guy-rope": {
      text: { en: "A tent peg or guy rope", id: "Pasak tenda atau tali penahan", pt: "Uma estaca de barraca ou corda de fixação", es: "Una estaca de carpa o una cuerda tensora" },
      hint: { en: "Holding a tent down.", id: "Menahan tenda tetap berdiri.", pt: "Segurando a barraca no chão.", es: "Sosteniendo la carpa en el suelo." }
    },
    "campsite-fire-ring-of-stones": {
      text: { en: "A fire ring of stones", id: "Lingkaran batu untuk api", pt: "Um círculo de pedras para fogueira", es: "Un círculo de piedras para fogata" },
      hint: { en: "A circle where fires are made.", id: "Lingkaran tempat api dibuat.", pt: "Um círculo onde se faz fogo.", es: "Un círculo donde se hace fuego." }
    },
    "campsite-long-thin-stick": {
      text: { en: "A long thin stick", id: "Ranting panjang yang tipis", pt: "Um graveto longo e fino", es: "Una ramita larga y delgada" },
      hint: { en: "Perfect for marshmallows.", id: "Sempurna untuk memanggang marshmallow.", pt: "Perfeito para assar marshmallow.", es: "Perfecta para asar malvaviscos." }
    },
    "campsite-pinecone": {
      text: { en: "A pinecone", id: "Biji pinus", pt: "Uma pinha", es: "Una piña" },
      hint: { en: "Under the pine trees.", id: "Di bawah pohon pinus.", pt: "Debaixo dos pinheiros.", es: "Debajo de los pinos." }
    },
    "campsite-flat-rock-to-sit-on": {
      text: { en: "A flat rock to sit on", id: "Batu datar untuk duduk", pt: "Uma pedra plana para sentar", es: "Una piedra plana para sentarse" },
      hint: { en: "Nature's chair.", id: "Kursi alami.", pt: "A cadeira da natureza.", es: "La silla de la naturaleza." }
    },
    "campsite-smoke-rising": {
      text: { en: "Smoke rising", id: "Asap yang mengepul", pt: "Fumaça subindo", es: "Humo subiendo" },
      hint: { en: "From a fire or a barbecue.", id: "Dari api atau panggangan.", pt: "De uma fogueira ou churrasqueira.", es: "De una fogata o una parrilla." }
    },
    "campsite-something-that-crunches-underfoot": {
      text: { en: "Something that crunches underfoot", id: "Sesuatu yang berderak di bawah kaki", pt: "Algo que estala sob os pés", es: "Algo que cruja bajo tus pies" },
      hint: { en: "Dry leaves, twigs, gravel.", id: "Daun kering, ranting, kerikil.", pt: "Folhas secas, galhos, cascalho.", es: "Hojas secas, ramitas, grava." }
    },
    "campsite-flashlight-beam": {
      text: { en: "A flashlight beam", id: "Sinar senter", pt: "Um feixe de lanterna", es: "Un haz de linterna" },
      hint: { en: "Light in the dark.", id: "Cahaya dalam gelap.", pt: "Luz no escuro.", es: "Luz en la oscuridad." }
    },
    "campsite-the-sun-through-the-trees": {
      text: { en: "The sun through the trees", id: "Matahari di sela pepohonan", pt: "O sol entre as árvores", es: "El sol entre los árboles" },
      hint: { en: "Look for rays between branches.", id: "Cari sinar di antara dahan.", pt: "Procure raios entre os galhos.", es: "Busca rayos entre las ramas." }
    },
    "campsite-footprint-in-the-dirt": {
      text: { en: "A footprint in the dirt", id: "Jejak kaki di tanah", pt: "Uma pegada na terra", es: "Una huella en la tierra" },
      hint: { en: "Human or animal — either counts.", id: "Manusia atau hewan — keduanya dihitung.", pt: "Humana ou animal — tanto faz.", es: "Humana o animal — cualquiera vale." }
    },
    "campsite-tree-you-can-hug": {
      text: { en: "A tree you can hug", id: "Pohon yang bisa dipeluk", pt: "Uma árvore que dá para abraçar", es: "Un árbol que puedas abrazar" },
      hint: { en: "Arms all the way around the trunk.", id: "Lingkarkan lenganmu mengelilingi batang.", pt: "Braços ao redor de todo o tronco.", es: "Rodea el tronco con los brazos." }
    },
    "campsite-feather": {
      text: { en: "A feather", id: "Bulu burung", pt: "Uma pena", es: "Una pluma" },
      hint: { en: "On the ground, or caught in a branch.", id: "Di tanah, atau tersangkut di dahan.", pt: "No chão, ou presa num galho.", es: "En el suelo, o atrapada en una rama." }
    },
    "campsite-log-to-balance-on": {
      text: { en: "A log to balance on", id: "Batang kayu untuk berjalan seimbang", pt: "Um tronco para equilibrar", es: "Un tronco para hacer equilibrio" },
      hint: { en: "Walk across it like a bridge.", id: "Lewati seperti jembatan.", pt: "Atravesse como se fosse uma ponte.", es: "Cruza caminando como si fuera un puente." }
    },
    "campsite-something-that-smells-like-smoke": {
      text: { en: "Something that smells like smoke", id: "Sesuatu yang berbau asap", pt: "Algo com cheiro de fumaça", es: "Algo que huela a humo" },
      hint: { en: "Campfire smell in the air.", id: "Bau api unggun di udara.", pt: "Cheiro de fogueira no ar.", es: "Olor a fogata en el aire." }
    },
    "campsite-spider-web": {
      text: { en: "A spider web", id: "Jaring laba-laba", pt: "Uma teia de aranha", es: "Una telaraña" },
      hint: { en: "Between branches, sparkling with dew.", id: "Di antara dahan, berkilau oleh embun.", pt: "Entre os galhos, brilhando com o orvalho.", es: "Entre las ramas, brillando con el rocío." }
    },
    "campsite-rock-with-moss-on-it": {
      text: { en: "A rock with moss on it", id: "Batu berlumut", pt: "Uma pedra com musgo", es: "Una piedra con musgo" },
      hint: { en: "Soft, green and damp.", id: "Lembut, hijau, dan lembap.", pt: "Macio, verde e úmido.", es: "Suave, verde y húmeda." }
    },
    "campsite-knot-in-a-rope": {
      text: { en: "A knot in a rope", id: "Simpul pada tali", pt: "Um nó numa corda", es: "Un nudo en una cuerda" },
      hint: { en: "Tied tight by a camper.", id: "Diikat erat oleh seorang pekemah.", pt: "Amarrado firme por um campista.", es: "Atado fuerte por un campista." }
    },
    "campsite-water-bottle": {
      text: { en: "A water bottle", id: "Botol air", pt: "Uma garrafa de água", es: "Una botella de agua" },
      hint: { en: "Every camper carries one.", id: "Setiap pekemah membawanya.", pt: "Todo campista carrega uma.", es: "Todo campista lleva una." }
    },
    "campsite-leaf-that-floats": {
      text: { en: "A leaf that floats", id: "Daun yang mengapung", pt: "Uma folha que flutua", es: "Una hoja que flota" },
      hint: { en: "Drop it in a puddle or stream.", id: "Jatuhkan ke genangan atau aliran air.", pt: "Solte numa poça ou num riacho.", es: "Suéltala en un charco o un arroyo." }
    },
    "campsite-sound-you-cant-see": {
      text: { en: "A sound you can't see", id: "Suara yang tidak terlihat sumbernya", pt: "Um som que você não vê", es: "Un sonido que no puedes ver" },
      hint: { en: "A bird, a rustle, a snap.", id: "Burung, desir, atau bunyi patah.", pt: "Um pássaro, um farfalhar, um estalo.", es: "Un ave, un crujido, un chasquido." }
    },
    "campsite-patch-of-shade": {
      text: { en: "A patch of shade", id: "Sebidang tempat teduh", pt: "Um pedaço de sombra", es: "Un rincón de sombra" },
      hint: { en: "Cool ground under a big tree.", id: "Tanah sejuk di bawah pohon besar.", pt: "Chão fresco debaixo de uma árvore grande.", es: "Suelo fresco bajo un árbol grande." }
    },
    "campsite-twig-shaped-like-a-y": {
      text: { en: "A twig shaped like a Y", id: "Ranting berbentuk Y", pt: "Um galhinho em forma de Y", es: "Una ramita en forma de Y" },
      hint: { en: "A natural fork in the wood.", id: "Cabang alami pada kayu.", pt: "Uma forquilha natural na madeira.", es: "Una horca natural en la madera." }
    },
    "garden-red-tomato-or-red-fruit": {
      text: { en: "A red tomato or red fruit", id: "Tomat merah atau buah merah", pt: "Um tomate vermelho ou fruta vermelha", es: "Un tomate rojo o una fruta roja" },
      hint: { en: "Ripe and ready to pick.", id: "Matang dan siap dipetik.", pt: "Maduro e pronto para colher.", es: "Maduro y listo para cosechar." }
    },
    "garden-bee-on-a-flower": {
      text: { en: "A bee on a flower", id: "Lebah di atas bunga", pt: "Uma abelha numa flor", es: "Una abeja en una flor" },
      hint: { en: "Busy collecting pollen. Watch quietly.", id: "Sibuk mengumpulkan serbuk sari. Amati dengan tenang.", pt: "Ocupada coletando pólen. Observe em silêncio.", es: "Ocupada recogiendo polen. Observa en silencio." }
    },
    "garden-watering-can-or-hose": {
      text: { en: "A watering can or hose", id: "Ember penyiram atau selang air", pt: "Um regador ou mangueira", es: "Una regadera o una manguera" },
      hint: { en: "What keeps the garden alive.", id: "Yang menjaga kebun tetap hidup.", pt: "O que mantém o jardim vivo.", es: "Lo que mantiene vivo el jardín." }
    },
    "garden-herb-you-can-smell": {
      text: { en: "A herb you can smell", id: "Herbal yang bisa dicium baunya", pt: "Uma erva que dá para cheirar", es: "Una hierba que puedas oler" },
      hint: { en: "Mint, basil or rosemary — rub a leaf.", id: "Mint, basil, atau rosemary — gosok daunnya.", pt: "Hortelã, manjericão ou alecrim — esfregue uma folha.", es: "Menta, albahaca o romero — frota una hoja." }
    },
    "garden-vegetable-growing-underground": {
      text: { en: "A vegetable growing underground", id: "Sayuran yang tumbuh di bawah tanah", pt: "Um legume que cresce debaixo da terra", es: "Una verdura que crece bajo tierra" },
      hint: { en: "Carrot tops or onions poking out.", id: "Daun wortel atau bawang yang mencuat.", pt: "Folhas de cenoura ou cebolas aparecendo.", es: "Hojas de zanahoria o cebollas asomando." }
    },
    "garden-butterfly": {
      text: { en: "A butterfly", id: "Kupu-kupu", pt: "Uma borboleta", es: "Una mariposa" },
      hint: { en: "Colourful wings, gentle flight.", id: "Sayap berwarna-warni, terbang lembut.", pt: "Asas coloridas, voo suave.", es: "Alas de colores, vuelo suave." }
    },
    "garden-seed-packet": {
      text: { en: "A seed packet", id: "Bungkus benih", pt: "Um pacote de sementes", es: "Un paquete de semillas" },
      hint: { en: "In the shed or near the beds.", id: "Di gudang atau dekat bedeng.", pt: "No galpão ou perto dos canteiros.", es: "En el cobertizo o cerca de los bancales." }
    },
    "garden-worm-in-the-soil": {
      text: { en: "A worm in the soil", id: "Cacing di dalam tanah", pt: "Uma minhoca no solo", es: "Una lombriz en la tierra" },
      hint: { en: "Lift a stone or dig gently.", id: "Angkat batu atau gali perlahan.", pt: "Levante uma pedra ou cave com cuidado.", es: "Levanta una piedra o excava con cuidado." }
    },
    "garden-flower-with-five-petals": {
      text: { en: "A flower with five petals", id: "Bunga berkelopak lima", pt: "Uma flor com cinco pétalas", es: "Una flor de cinco pétalos" },
      hint: { en: "Count them carefully.", id: "Hitung dengan teliti.", pt: "Conte com atenção.", es: "Cuéntalos con cuidado." }
    },
    "garden-something-green-you-can-eat": {
      text: { en: "Something green you can eat", id: "Sesuatu hijau yang bisa dimakan", pt: "Algo verde que dá para comer", es: "Algo verde que puedas comer" },
      hint: { en: "Lettuce, peas, herbs.", id: "Selada, kacang polong, herbal.", pt: "Alface, ervilha, ervas.", es: "Lechuga, guisantes, hierbas." }
    },
    "garden-garden-decoration": {
      text: { en: "A garden decoration", id: "Hiasan kebun", pt: "Uma decoração de jardim", es: "Una decoración de jardín" },
      hint: { en: "A gnome, a statue, a wind chime.", id: "Kurcaci, patung, atau lonceng angin.", pt: "Um gnomo, uma estátua, um sino de vento.", es: "Un gnomo, una estatua, un carillón de viento." }
    },
    "garden-ladybug": {
      text: { en: "A ladybug", id: "Kumbang koksi", pt: "Uma joaninha", es: "Una mariquita" },
      hint: { en: "Red with black spots, on a leaf.", id: "Merah berbintik hitam, di atas daun.", pt: "Vermelha com pintas pretas, numa folha.", es: "Roja con puntos negros, sobre una hoja." }
    },
    "garden-leaf-with-dew-on-it": {
      text: { en: "A leaf with dew on it", id: "Daun berembun", pt: "Uma folha com orvalho", es: "Una hoja con rocío" },
      hint: { en: "Best in the early morning.", id: "Paling bagus di pagi hari.", pt: "Melhor de manhã cedinho.", es: "Mejor temprano en la mañana." }
    },
    "garden-pot-with-a-plant-in-it": {
      text: { en: "A pot with a plant in it", id: "Pot berisi tanaman", pt: "Um vaso com uma planta", es: "Una maceta con una planta" },
      hint: { en: "On a step or a shelf.", id: "Di tangga atau rak.", pt: "Num degrau ou numa prateleira.", es: "En un escalón o en un estante." }
    },
    "garden-fence-post": {
      text: { en: "A fence post", id: "Tiang pagar", pt: "Um poste de cerca", es: "Un poste de cerca" },
      hint: { en: "Holding the garden boundary.", id: "Menahan batas kebun.", pt: "Segurando o limite do jardim.", es: "Sosteniendo el límite del jardín." }
    },
    "garden-ripe-fruit-on-a-tree-or-bush": {
      text: { en: "A ripe fruit on a tree or bush", id: "Buah matang di pohon atau semak", pt: "Uma fruta madura numa árvore ou arbusto", es: "Una fruta madura en un árbol o arbusto" },
      hint: { en: "Ready to eat, not green.", id: "Siap dimakan, tidak mentah.", pt: "Pronta para comer, não verde.", es: "Lista para comer, no verde." }
    },
    "garden-sprinkler-or-water-drops": {
      text: { en: "A sprinkler or water drops", id: "Penyiram atau tetesan air", pt: "Um aspersor ou gotas de água", es: "Un aspersor o gotas de agua" },
      hint: { en: "Water in the air or on leaves.", id: "Air di udara atau di atas daun.", pt: "Água no ar ou nas folhas.", es: "Agua en el aire o sobre las hojas." }
    },
    "garden-stone-border-or-edging": {
      text: { en: "A stone border or edging", id: "Pembatas batu", pt: "Uma borda de pedras", es: "Un borde de piedras" },
      hint: { en: "Stones lining a bed or path.", id: "Batu yang melapisi bedeng atau jalan.", pt: "Pedras contornando um canteiro ou caminho.", es: "Piedras bordeando un bancal o un sendero." }
    },
    "garden-compost-pile-or-heap": {
      text: { en: "A compost pile or heap", id: "Tumpukan kompos", pt: "Uma pilha de composto", es: "Una pila de compost" },
      hint: { en: "Where old plants turn to soil.", id: "Tempat tanaman tua berubah menjadi tanah.", pt: "Onde plantas velhas viram terra.", es: "Donde las plantas viejas se convierten en tierra." }
    },
    "garden-sprout-with-two-leaves": {
      text: { en: "A sprout with two leaves", id: "Kecambah berdaun dua", pt: "Um broto com duas folhas", es: "Un brote con dos hojas" },
      hint: { en: "A baby plant just starting.", id: "Tanaman bayi yang baru tumbuh.", pt: "Uma plantinha começando.", es: "Una plantita que recién empieza." }
    },
    "garden-flower-that-opens-in-the-sun": {
      text: { en: "A flower that opens in the sun", id: "Bunga yang mekar di bawah matahari", pt: "Uma flor que abre ao sol", es: "Una flor que se abre con el sol" },
      hint: { en: "Closed at night, open by day.", id: "Tertutup di malam hari, terbuka di siang hari.", pt: "Fechada à noite, aberta de dia.", es: "Cerrada de noche, abierta de día." }
    },
    "garden-gardening-glove": {
      text: { en: "A gardening glove", id: "Sarung tangan berkebun", pt: "Uma luva de jardinagem", es: "Un guante de jardinería" },
      hint: { en: "Muddy fingers stay clean.", id: "Jari berlumpur tetap bersih.", pt: "Dedos com lama ficam limpos.", es: "Los dedos con barro se mantienen limpios." }
    },
    "beach-shell-with-a-spiral": {
      text: { en: "A shell with a spiral", id: "Kerang spiral", pt: "Uma concha em espiral", es: "Una concha en espiral" },
      hint: { en: "Twists round like a snail.", id: "Berpilin seperti siput.", pt: "Enrola como um caracol.", es: "Se enrosca como un caracol." }
    },
    "beach-smooth-pebble": {
      text: { en: "A smooth pebble", id: "Kerikil halus", pt: "Uma pedrinha lisa", es: "Una piedrita lisa" },
      hint: { en: "Worn soft by the sea.", id: "Dihaluskan oleh laut.", pt: "Alisada pelo mar.", es: "Suavizada por el mar." }
    },
    "beach-piece-of-seaweed": {
      text: { en: "A piece of seaweed", id: "Sehelai rumput laut", pt: "Um pedaço de alga", es: "Un trozo de alga" },
      hint: { en: "Green or brown, washed ashore.", id: "Hijau atau cokelat, terdampar di pantai.", pt: "Verde ou marrom, trazida pelo mar.", es: "Verde o marrón, arrastrada a la orilla." }
    },
    "beach-crab-or-a-crab-shell": {
      text: { en: "A crab or a crab shell", id: "Kepiting atau cangkang kepiting", pt: "Um caranguejo ou casca de caranguejo", es: "Un cangrejo o un caparazón de cangrejo" },
      hint: { en: "Near rocks or in a rock pool.", id: "Di dekat batu atau di kolam karang.", pt: "Perto das pedras ou numa poça de maré.", es: "Cerca de las rocas o en una poza de marea." }
    },
    "beach-footprint-in-the-sand": {
      text: { en: "A footprint in the sand", id: "Jejak kaki di pasir", pt: "Uma pegada na areia", es: "Una huella en la arena" },
      hint: { en: "Yours counts — make one!", id: "Jejakmu dihitung — buat satu!", pt: "A sua vale — deixe uma!", es: "La tuya vale — ¡deja una!" }
    },
    "beach-wave-that-reaches-your-toes": {
      text: { en: "A wave that reaches your toes", id: "Ombak yang menyentuh jari kaki", pt: "Uma onda que chega aos dedos dos pés", es: "Una ola que llegue a tus dedos" },
      hint: { en: "Stand at the water's edge.", id: "Berdirilah di tepi air.", pt: "Fique na beira da água.", es: "Párate en la orilla del agua." }
    },
    "beach-something-white": {
      text: { en: "Something white", id: "Sesuatu yang putih", pt: "Algo branco", es: "Algo blanco" },
      hint: { en: "A shell, foam, a feather.", id: "Kerang, buih, atau bulu.", pt: "Uma concha, espuma, uma pena.", es: "Una concha, espuma, una pluma." }
    },
    "beach-rock-pool": {
      text: { en: "A rock pool", id: "Kolam karang", pt: "Uma poça de maré", es: "Una poza de marea" },
      hint: { en: "A little sea left behind by the tide.", id: "Laut kecil yang tertinggal saat air surut.", pt: "Um pedacinho de mar deixado pela maré.", es: "Un pedacito de mar que dejó la marea." }
    },
    "beach-feather-on-the-sand": {
      text: { en: "A feather on the sand", id: "Bulu di atas pasir", pt: "Uma pena na areia", es: "Una pluma en la arena" },
      hint: { en: "Left by a gull.", id: "Ditinggalkan oleh burung camar.", pt: "Deixada por uma gaivota.", es: "Dejada por una gaviota." }
    },
    "beach-piece-of-driftwood": {
      text: { en: "A piece of driftwood", id: "Sepotong kayu apung", pt: "Um pedaço de madeira flutuante", es: "Un trozo de madera flotante" },
      hint: { en: "A stick the sea brought in.", id: "Ranting yang dibawa laut.", pt: "Um graveto que o mar trouxe.", es: "Una ramita que trajo el mar." }
    },
    "beach-shadow-on-the-sand": {
      text: { en: "A shadow on the sand", id: "Bayangan di atas pasir", pt: "Uma sombra na areia", es: "Una sombra en la arena" },
      hint: { en: "Yours, or a rock's, or a bird's.", id: "Bayanganmu, batu, atau burung.", pt: "A sua, de uma pedra, ou de um pássaro.", es: "La tuya, la de una roca o la de un ave." }
    },
    "beach-seagull-or-shore-bird": {
      text: { en: "A seagull or shore bird", id: "Burung camar atau burung pantai", pt: "Uma gaivota ou ave costeira", es: "Una gaviota o ave costera" },
      hint: { en: "Listen for the cry.", id: "Dengarkan suaranya.", pt: "Escute o grito.", es: "Escucha su grito." }
    },
    "beach-shell-with-a-hole-in-it": {
      text: { en: "A shell with a hole in it", id: "Kerang berlubang", pt: "Uma concha com um furo", es: "Una concha con un agujero" },
      hint: { en: "The sea wore it through.", id: "Laut yang melubanginya.", pt: "O mar a furou.", es: "El mar la perforó." }
    },
    "beach-something-that-sparkles-in-the-sand": {
      text: { en: "Something that sparkles in the sand", id: "Sesuatu yang berkilau di pasir", pt: "Algo que brilha na areia", es: "Algo que brille en la arena" },
      hint: { en: "Mica, quartz, wet grains.", id: "Mika, kuarsa, atau butiran basah.", pt: "Mica, quartzo, grãos molhados.", es: "Mica, cuarzo, granos mojados." }
    },
    "beach-jellyfish": {
      text: { en: "A jellyfish", id: "Ubur-ubur", pt: "Uma água-viva", es: "Una medusa" },
      hint: { en: "Look only — never touch.", id: "Lihat saja — jangan sentuh.", pt: "Só olhe — nunca toque.", es: "Solo mira — nunca toques." }
    },
    "beach-sandcastle-or-sand-shape": {
      text: { en: "A sandcastle or sand shape", id: "Istana pasir atau bentuk pasir", pt: "Um castelo de areia ou forma na areia", es: "Un castillo de arena o una forma de arena" },
      hint: { en: "Build one, or find one.", id: "Buat satu, atau temukan satu.", pt: "Construa um, ou ache um.", es: "Construye uno, o encuentra uno." }
    },
    "beach-tide-line-of-shells-and-seaweed": {
      text: { en: "A tide line of shells and seaweed", id: "Garis pasang berisi kerang dan rumput laut", pt: "Uma linha de maré com conchas e algas", es: "Una línea de marea con conchas y algas" },
      hint: { en: "Where the last high tide stopped.", id: "Tempat pasang tinggi terakhir berhenti.", pt: "Onde a última maré alta parou.", es: "Donde se detuvo la última marea alta." }
    },
    "beach-birds-footprint": {
      text: { en: "A bird's footprint", id: "Jejak kaki burung", pt: "Uma pegada de pássaro", es: "Una huella de ave" },
      hint: { en: "Tiny three-toed tracks in wet sand.", id: "Jejak kecil berjari tiga di pasir basah.", pt: "Pequenos rastros de três dedos na areia molhada.", es: "Pequeñas huellas de tres dedos en la arena mojada." }
    },
    "beach-stone-with-stripes": {
      text: { en: "A stone with stripes", id: "Batu bergaris", pt: "Uma pedra listrada", es: "Una piedra rayada" },
      hint: { en: "Layers of colour in one rock.", id: "Lapisan warna dalam satu batu.", pt: "Camadas de cor numa só pedra.", es: "Capas de color en una sola roca." }
    },
    "beach-sea-foam": {
      text: { en: "Sea foam", id: "Buih laut", pt: "Espuma do mar", es: "Espuma de mar" },
      hint: { en: "White bubbles at the water's edge.", id: "Gelembung putih di tepi air.", pt: "Bolhas brancas na beira da água.", es: "Burbujas blancas en la orilla del agua." }
    },
    "beach-shell-smaller-than-your-thumb": {
      text: { en: "A shell smaller than your thumb", id: "Kerang yang lebih kecil dari jempolmu", pt: "Uma concha menor que o seu dedão", es: "Una concha más pequeña que tu pulgar" },
      hint: { en: "Tiny treasure hunting.", id: "Berburu harta kecil.", pt: "Caça a um tesourinho.", es: "Caza de un tesorito." }
    },
    "beach-something-the-sea-left-behind": {
      text: { en: "Something the sea left behind", id: "Sesuatu yang ditinggalkan laut", pt: "Algo que o mar deixou para trás", es: "Algo que el mar dejó atrás" },
      hint: { en: "Anything that came in with the tide.", id: "Apa saja yang terbawa pasang.", pt: "Qualquer coisa que veio com a maré.", es: "Cualquier cosa que haya traído la marea." }
    }
  };

  // Lookups with English fallback. `fb` is the stored English text/hint
  // from a saved game (pre-i18n saves have no key) — the last fallback.
  function pick(map, lang, fb) {
    if (!map) return fb || "";
    lang = normalizeLang(lang);
    if (map[lang]) return map[lang];
    if (map.en) return map.en;
    return fb || "";
  }
  function itemText(key, lang, fb) {
    var it = key ? ITEMS[key] : null;
    return it ? pick(it.text, lang, fb) : (fb || "");
  }
  function itemHint(key, lang, fb) {
    var it = key ? ITEMS[key] : null;
    return it ? pick(it.hint, lang, fb) : (fb || "");
  }
  function placeName(key, lang, fb) {
    var p = key ? PLACES[key] : null;
    return p ? pick(p.name, lang, fb) : (fb || key || "");
  }
  function placeDesc(key, lang, fb) {
    var p = key ? PLACES[key] : null;
    return p ? pick(p.desc, lang, fb) : (fb || "");
  }
  function ageLabel(key, lang, fb) {
    var a = key ? AGES[key] : null;
    return a ? pick(a.label, lang, fb) : (fb || key || "");
  }
  function ageDesc(key, lang, fb) {
    var a = key ? AGES[key] : null;
    return a ? pick(a.desc, lang, fb) : (fb || "");
  }
  function colorName(name, lang, fb) {
    var c = name ? COLORS[name] : null;
    return c ? pick(c, lang, fb) : (fb || name || "");
  }
  function durationSub(mins, lang, fb) {
    var d = DURATIONS[mins];
    return d ? pick(d.sub, lang, fb) : (fb || "");
  }

  var api = {
    SUPPORTED: SUPPORTED, DEFAULT_LANG: DEFAULT_LANG, LANG_KEY: LANG_KEY,
    LANGS: LANGS, STRINGS: STRINGS, ITEMS: ITEMS,
    PLACES: PLACES, AGES: AGES, COLORS: COLORS, DURATIONS: DURATIONS,
    normalizeLang: normalizeLang, getLang: getLang, setLang: setLang,
    t: t, itemText: itemText, itemHint: itemHint,
    placeName: placeName, placeDesc: placeDesc,
    ageLabel: ageLabel, ageDesc: ageDesc,
    colorName: colorName, durationSub: durationSub
  };
  root.TRAILO_I18N = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
