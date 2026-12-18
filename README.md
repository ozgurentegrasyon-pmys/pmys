# PMYS

Pardus istemcileri için merkezi yönetim paneli. Panelden cihaz kaydı, politika, ağ erişimi, uyumluluk ve sistem ölçümlerini yönetebilirsiniz. [0.1.8 sürüm notları](https://github.com/ozgurentegrasyon-pmys/pmys/releases/tag/v0.1.8) · [Docker Hub](https://hub.docker.com/r/cserma/pmys-main)

## Kurulum

Linux/amd64 sunucuda Docker Engine, Docker Compose v2, Git ve Python 3 gerekir. Panel, modülleri aynı sunucuda kurmak için Docker soketini kullanır. Kurulumu Docker erişimi olan bir hesapla çalıştırın.

```sh
git clone --branch v0.1.8 https://github.com/ozgurentegrasyon-pmys/pmys.git
cd pmys
./kur.sh http://localhost:8080
```

Başka bir bilgisayardan bağlanacaksanız komutta sunucunun IP adresini veya alan adını kullanın. Paneli bu adreste açın. İlk yönetici hesabını oluştururken gereken kurulum anahtarını sunucuda okuyabilirsiniz.

```sh
sed -n 's/^PMYS_SETUP_TOKEN=//p' .env
```

**Kurulum** sayfasından modülleri seçin. İlk kurulumda imajlar indirilir. Sistem analizi ayrıca yaklaşık 5,6 GB boyutunda bir model indirir.

## Güncelleme

Önce panel verilerini ve modül veritabanlarını yedekleyin. Kurulum dizinindeki `.env` dosyasını koruyun.

```sh
git fetch --tags
git switch --detach v0.1.8
./kur.sh
```

Panel açıldıktan sonra **Kurulum** sayfasından **Kurulu modülleri yeniden kur** seçeneğini kullanın. Özel bir modül imaj etiketi belirlediyseniz önce bu değeri `0.1.8` yapın.

## İstemci kurulumu

**İstemciler → Ajanı indir (.deb)** düğmesi, panel imajındaki `pmys-agent_0.1.3-3_amd64.deb` paketini indirir. Yeni bir istemci için aynı sayfada kayıt anahtarı oluşturun ve gösterilen komutları istemcide çalıştırın. Kayıtlı bir cihazı güncellerken paketi kurmanız yeterlidir. [Ajan kurulumu ve paket doğrulaması](https://github.com/ozgurentegrasyon-pmys/pmys-agent#debian-paketiyle-kurulum)

## Modüller

Bu sürümde ajan 116 hazır politikayı uygulayabilir. Desteklenenleri Politika ekranından görebilirsiniz.

Politika ve Yapay Zekâ birlikte kurulduğunda iki modülde aynı kullanıcı dizini, politika kataloğu ve istemci envanteri açılır. Yapay Zekâ’nın ekran kilidi ve parola süresi kuralları istemcideki oturum adına atanır.

Sunucudaki sistem analizi modeli, Yapay Zekâ modülü açılırken arka planda yüklenir. **Sistem → Model deposu** bölümünde bellekte tutma süresini ayarlayabilirsiniz. `-1` modeli bellekte tutar, `10m` on dakika sonra boşaltır. `0` seçildiğinde model ilk istekle yüklenir ve yanıt tamamlanınca bellekten çıkar.

## Kaynak

Panel bu depoda. Django modülleri, LDAP, RADIUS ve ajan kendi depolarında geliştirilir. Bu sürümün kaynaklarını birlikte almak için şu iki komutu çalıştırın.

```sh
git submodule update --init
docker build -f main/Dockerfile -t pmys-main .
```

| Bileşen | Depo |
| --- | --- |
| Ajan | [pmys-agent](https://github.com/ozgurentegrasyon-pmys/pmys-agent) |
| Sistem analizi | [pmys-ai](https://github.com/ozgurentegrasyon-pmys/pmys-ai) |
| Politika | [pmys-policy](https://github.com/ozgurentegrasyon-pmys/pmys-policy) |
| Ağ erişimi | [pmys-aeks](https://github.com/ozgurentegrasyon-pmys/pmys-aeks) |
| Uyumluluk | [pmys-compliance](https://github.com/ozgurentegrasyon-pmys/pmys-compliance) |
| LDAP | [pmys-ldap](https://github.com/ozgurentegrasyon-pmys/pmys-ldap) |
| RADIUS | [pmys-radius](https://github.com/ozgurentegrasyon-pmys/pmys-radius) |

Panelin FastAPI kodu `main/server`, Docker Hub sürümünden gelen derlenmiş arayüz `main/web/out` altındadır. Proje GPL-3.0 ile dağıtılır. Üçüncü taraf bileşenlerin lisansları dosyalarıyla birliktedir. [Lisans](LICENSE)
