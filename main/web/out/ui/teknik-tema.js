(() => {
  const root = document.documentElement;
  root.lang = "tr";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    let choice;
    try {
      choice = localStorage.getItem("theme");
    } catch {}
    root.dataset.theme = ["dark", "light"].includes(choice)
      ? choice
      : system.matches
        ? "dark"
        : "light";
  }
  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", apply);
})();
(() => {
  const resources = {
    Client: ["İstemciler", "İstemci ayrıntıları"],
    "Client Log": ["İstemci günlükleri", "İstemci kaydı"],
    "Client Policy Log": [
      "İstemci politika günlükleri",
      "Politika uygulama kaydı",
    ],
    "Client Policy Assignment Log": [
      "İstemci atama günlükleri",
      "İstemci atama kaydı",
    ],
    Script: ["Betikler", "Betik ayrıntıları"],
    Policy: ["Politikalar", "Politika ayrıntıları"],
    "Policy Type": ["Politika türleri", "Politika türü"],
    "Policy Assignment": ["Politika atamaları", "Politika ataması"],
    "Policy Log": ["Politika günlükleri", "Politika kaydı"],
    User: ["Kullanıcılar", "Kullanıcı ayrıntıları"],
    Group: ["Gruplar", "Grup ayrıntıları"],
    Organization: ["Kuruluşlar", "Kuruluş ayrıntıları"],
  };
  const labels = new Map([
    ["Api Root", "API dizini"],
    ["Raw data", "Ham veri"],
    ["HTML form", "Form"],
    ["Get Zombie Reports", "Zombi süreç raporları"],
    ["Generate Script", "Betik oluşturma"],
    ["Analyze Logs", "Günlük analizi"],
    ["Analyze Security", "Güvenlik analizi"],
    ["Admin Chatbot View", "Yönetici asistanı"],
    ["Ai Optimize Policy", "Politika iyileştirme"],
    ["Ai Analyze Password", "Parola analizi"],
    ["Ai Prioritize Patches", "Yama önceliklendirme"],
    ["Ai Debug Script", "Betik hata analizi"],
    ["Ai Generate Report", "Rapor oluşturma"],
    ["Ai Generate Self Report", "İstemci değerlendirme raporu"],
    ["Analyze App Usage", "Uygulama kullanımı analizi"],
    ["Ai Query Clients", "İstemci sorgusu"],
    ["Simulate Package Impact", "Paket etkisi benzetimi"],
    ["Package Simulation Status", "Paket benzetiminin durumu"],
    ["Ai Maintenance Planner", "Bakım planı"],
    ["Run Script", "Betik çalıştırma"],
    ["Get Security Audits", "Güvenlik denetimleri"],
    ["Get Command Audits", "Komut denetimleri"],
    ["Get Persistence Records", "Kalıcılık kayıtları"],
    ["Analyze Behavior View", "Davranış analizi"],
    ["Tree", "Dizin ağacı"],
    ["Organizations", "Kuruluşlar"],
    ["Organization Detail", "Kuruluş ayrıntıları"],
    ["Groups", "Gruplar"],
    ["Group Detail", "Grup ayrıntıları"],
    ["Users", "Kullanıcılar"],
    ["User Detail", "Kullanıcı ayrıntıları"],
    ["User Move", "Kullanıcı taşıma"],
    ["User Active", "Kullanıcı etkinlik durumu"],
    ["Import Upload", "Dizin içe aktarma dosyası"],
    ["Import Validate", "Dizin içe aktarma doğrulaması"],
    ["Import Apply", "Dizin içe aktarma"],
    ["Next Ids", "Sıradaki dizin kimlikleri"],
    ["Clients List", "LAPS istemcileri"],
    ["Client Secret By Key", "Yerel yönetici parolası"],
    ["Client Rotate By Key", "Yerel parola yenileme"],
    ["Client History By Key", "Yerel parola geçmişi"],
    ["Clients Bulk Rotate", "Toplu yerel parola yenileme"],
    ["Client Accounts", "İstemcinin yerel hesapları"],
    ["Client Effective Policy", "İstemcide geçerli parola politikası"],
    ["Create Assignment", "Parola politikası atama"],
    ["List Assignments", "Parola politikası atamaları"],
    ["Delete Assignment", "Parola politikası atamasını kaldırma"],
    ["Logs List", "Parola erişim kayıtları"],
    ["Grant Create", "Parola görüntüleme izni"],
    ["Register Agent", "Ajan kaydı"],
    ["Approve Pending Device", "Cihaz onayı"],
    ["Reject Pending Device", "Cihaz isteğini reddetme"],
    ["Resolve Threat", "Tehdit çözümleme"],
    ["Archive Threat", "Tehdit arşivleme"],
    ["Send Query To Agent", "Ajan sorgusu"],
    ["Delete Posture Result", "Sorgu sonucunu silme"],
    ["Butunluk Ihlali Analiz", "Bütünlük ihlali bildirimi"],
    ["Resolve Integrity Threat", "Bütünlük ihlalini çözümleme"],
    ["Delete Integrity Threat", "Bütünlük ihlali kaydını silme"],
    ["Get Admin Info", "Yönetici profili"],
    ["Update Admin Username", "Yönetici kullanıcı adı"],
    ["Set Admin Password", "Kilit parolası belirleme"],
    ["Remove Admin Password", "Kilit parolasını kaldırma"],
    ["Network Settings", "Ağ ve RADIUS ayarları"],
    ["Server Certificate", "RADIUS sunucu sertifikası"],
  ]);
  for (const [resource, [list, detail]] of Object.entries(resources)) {
    labels.set(resource + " List", list);
    labels.set(resource + " Instance", detail);
  }
  if (location.pathname.includes("/laps/api/")) {
    labels.set("Policy List", "Parola politikaları");
    labels.set("Policy Instance", "Parola politikası ayrıntıları");
    labels.set("Api Root", "Parola yönetimi API dizini");
  }
  document.querySelector('form[data-method="OPTIONS"]')?.remove();
  for (const control of document.querySelectorAll("[title]")) {
    const title = control.title;
    if (title === "Specify a format for the GET request") {
      control.title = "Yanıt biçimini seç";
      control.setAttribute("aria-label", control.title);
    } else {
      const method =
        /^Make an? (GET|POST|PUT|PATCH|DELETE) request on the /.exec(
          title,
        )?.[1];
      if (method) control.title = method + " isteği gönder";
    }
  }
  for (const node of document.querySelectorAll(
    "h1,.breadcrumb a,.nav-tabs a",
  )) {
    const label = labels.get(node.textContent.trim());
    if (label) node.textContent = label;
  }

  const fields = {
    "Media type:": "İçerik türü",
    "Content:": "İçerik",
    "Account name": "Hesap adı",
    "Allow plaintext backup": "Düz metin yedeklemeye izin ver",
    "Backup directory": "Yedekleme hedefi",
    Description: "Açıklama",
    Disabled: "Devre dışı",
    "Enforce max age": "En uzun parola geçerlilik süresini uygula",
    "History keep": "Saklanacak geçmiş kaydı sayısı",
    Length: "Parola uzunluğu",
    Name: "Ad",
    "Post auth action": "Kimlik doğrulamadan sonraki işlem",
    "Post auth delay minutes": "İşlem gecikmesi (dakika)",
    Readers: "Okuma yetkisi olanlar",
    "Rename admin": "Yönetici hesabını yeniden adlandır",
    "Rename admin to": "Yeni yönetici hesabı adı",
    "Rotate on unlock": "Kilit açılınca parolayı yenile",
    "Rotation days": "Parola yenileme aralığı (gün)",
    "Use digits": "Rakam kullan",
    "Use lower": "Küçük harf kullan",
    "Use symbols": "Sembol kullan",
    "Use upper": "Büyük harf kullan",
    "View ttl seconds": "Parola görüntüleme süresi (saniye)",
    Content: "İçerik",
    Action: "İşlem",
    "Assigned to id": "Atama hedefi",
    "CIS Tipi mi?": "CIS politikası",
    Details: "Ayrıntılar",
    Email: "E-posta",
    "First name": "Ad",
    "Group dn": "Grup DN’si",
    "Group ids": "Grup kimlikleri",
    Hostname: "Cihaz adı",
    "Ip address": "IP adresi",
    "Is active": "Etkin",
    "Last login": "Son oturum",
    "Last name": "Soyadı",
    "Last seen": "Son görülme",
    "Mac address": "MAC adresi",
    Organization: "Kuruluş",
    "Organization dn": "Kuruluş DN’si",
    Parameters: "Parametreler",
    "Pmys device id": "PMYS cihaz kimliği",
    Policies: "Politikalar",
    "Policy id": "Politika",
    "Policy ids": "Politika kimlikleri",
    "Policy type": "Politika türü",
    Status: "Durum",
    "System info": "Sistem bilgileri",
    "User dn": "Kullanıcı DN’si",
    Username: "Kullanıcı adı",
    Users: "Kullanıcılar",
    "Users logged in": "Oturum açan kullanıcılar",
    Uuid: "UUID",
  };
  document.querySelectorAll("form label").forEach((label, index) => {
    const text = [...label.childNodes].find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
    );
    const name = text?.textContent.trim();
    if (name && Object.hasOwn(fields, name)) text.textContent = fields[name];
    if (!label.control) {
      const input = label
        .closest(".form-group")
        ?.querySelector("input:not([type=hidden]),select,textarea");
      if (input) {
        input.id ||= "pmys-api-field-" + index;
        label.htmlFor = input.id;
      }
    }
  });
  const choices = {
    Disabled: "Devre dışı",
    Logoff: "Oturumu kapat",
    None: "Yok",
    Reboot: "Yeniden başlat",
    ResetPassword: "Parolayı yenile",
    "Server DB": "Sunucu veri tabanı",
    Shutdown: "Bilgisayarı kapat",
  };
  for (const option of document.querySelectorAll(
    'select[name="backup_directory"] option,select[name="post_auth_action"] option',
  )) {
    const name = option.textContent.trim();
    if (Object.hasOwn(choices, name) && option.hasAttribute("value"))
      option.textContent = choices[name];
  }
  const confirm = document.querySelector("#deleteModal");
  if (confirm) {
    window.jQuery?.(confirm)
      .on("show.bs.modal", () => {
        confirm.removeAttribute("aria-hidden");
        confirm.setAttribute("aria-modal", "true");
      })
      .on("hidden.bs.modal", () => {
        confirm.removeAttribute("aria-modal");
        confirm.setAttribute("aria-hidden", "true");
      });
    const question = confirm.querySelector("h4");
    if (question) {
      question.id = "pmys-api-delete-title";
      question.textContent = "Bu kaydı silmek istiyor musunuz?";
      confirm.setAttribute("aria-labelledby", question.id);
    }
    const cancel = confirm.querySelector("[data-dismiss=modal]"),
      remove = confirm.querySelector("form button");
    if (cancel) cancel.textContent = "Vazgeç";
    if (remove) remove.textContent = "Sil";
  }
  const landmarks = {
    navbar: "Gezinme",
    content: "İçerik",
    "request form": "İstek formu",
    "main content": "Ana içerik",
    "request info": "İstek bilgileri",
    "response info": "Yanıt bilgileri",
  };
  for (const region of document.querySelectorAll("[aria-label]")) {
    const name = region.getAttribute("aria-label");
    if (Object.hasOwn(landmarks, name))
      region.setAttribute("aria-label", landmarks[name]);
  }
  const heading = document.querySelector("h1");
  if (heading && document.title.endsWith("PMYS API"))
    document.title = heading.textContent.trim() + " · PMYS API";
})();
