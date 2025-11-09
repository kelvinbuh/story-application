import NewPresenter from './new-presenter';
import { convertBase64ToBlob } from '../../utils';
import * as CityCareAPI from '../../data/api';
import { generateLoaderAbsoluteTemplate } from '../../templates';
import Camera from '../../utils/camera';
import Map from '../../../utills/map';
import Database from '../../data/database';

export default class NewPage {
  #presenter = null;
  #form = null;
  #camera = null;
  #isCameraOpen = false;
  #takenDocumentations = [];
  #map = null;
  #draggableMarker = null;

  async render() {
    return `
      <section>
        <div class="new-story__header">
          <div class="container">
            <h1 class="new-story__header__title">Buat Story Baru</h1>
            <p class="new-story__header__description">
              Silakan lengkapi formulir di bawah untuk membuat story baru.<br>
              Pastikan story yang dibuat adalah valid dan menarik.
            </p>
          </div>
        </div>
      </section>
  
      <section class="container">
        <div class="new-form__container">
          <form id="new-form" class="new-form">
            <div class="form-control">
              <label for="name-input" class="new-form__name__title">Nama/Judul Story</label>
              <div class="new-form__name__container">
                <input
                  id="name-input"
                  name="name"
                  type="text"
                  placeholder="Masukkan nama atau judul story"
                  aria-describedby="name-input-more-info"
                  required
                >
              </div>
              <div id="name-input-more-info">Pastikan nama story dibuat dengan jelas dan deskriptif dalam 1 kalimat.</div>
            </div>
            
            <div class="form-control">
              <label for="description-input" class="new-form__description__title">Deskripsi</label>
              <div class="new-form__description__container">
                <textarea
                  id="description-input"
                  name="description"
                  placeholder="Masukkan deskripsi lengkap story. Anda dapat menjelaskan apa yang terjadi, dimana, kapan, dll."
                ></textarea>
              </div>
            </div>
            
            <div class="form-control">
              <label for="documentations-input" class="new-form__documentations__title">Foto Story</label>
              <div id="documentations-more-info">Anda wajib menyertakan minimal 1 foto untuk story Anda.</div>
  
              <div class="new-form__documentations__container">
                <div class="new-form__documentations__buttons">
                  <button id="documentations-input-button" class="btn btn-outline" type="button">
                    <i class="fas fa-image"></i> Pilih Gambar
                  </button>
                  <input
                    id="documentations-input"
                    name="documentations"
                    type="file"
                    accept="image/*"
                    multiple
                    hidden="hidden"
                    aria-multiline="true"
                    aria-describedby="documentations-more-info"
                  >
                  <button id="open-documentations-camera-button" class="btn btn-outline" type="button">
                    <i class="fas fa-camera"></i> Buka Kamera
                  </button>
                </div>
                <div id="camera-container" class="new-form__camera__container">
                  <video id="camera-video" class="new-form__camera__video">
                    Video stream not available.
                  </video>
                  <canvas id="camera-canvas" class="new-form__camera__canvas"></canvas>
  
                  <div class="new-form__camera__tools">
                    <select id="camera-select"></select>
                    <div class="new-form__camera__tools_buttons">
                      <button id="camera-take-button" class="btn" type="button">
                        <i class="fas fa-camera"></i> Ambil Gambar
                      </button>
                    </div>
                  </div>
                </div>
                <ul id="documentations-taken-list" class="new-form__documentations__outputs"></ul>
              </div>
            </div>
            
            <div class="form-control">
              <div class="new-form__location__title">Lokasi (Opsional)</div>
              <div style="margin-bottom: 8px; color: #666; font-size: 14px;">
                💡 Klik pada peta untuk memilih lokasi, atau geser marker yang sudah ada.
              </div>
  
              <div class="new-form__location__container">
                <div class="new-form__location__map__container">
                  <div id="map" class="new-form__location__map"></div>
                  <div id="map-loading-container"></div>
                </div>
                <div class="new-form__location__lat-lng">
                  <div class="form-control">
                    <label for="latitude-input">Latitude</label>
                    <input id="latitude-input" type="number" name="latitude" value="-6.175389" step="any">
                  </div>
                  <div class="form-control">
                    <label for="longitude-input">Longitude</label>
                    <input id="longitude-input" type="number" name="longitude" value="106.827139" step="any">
                  </div>
                </div>
              </div>
            </div>
            
            <div class="form-buttons">
              <span id="submit-button-container">
                <button class="btn" type="submit">
                  <i class="fas fa-paper-plane"></i> Buat Story
                </button>
              </span>
              <a class="btn btn-outline" href="#/">
                <i class="fas fa-times"></i> Batal
              </a>
            </div>

            <!-- 🔔 Tambahan tombol Try Notify Me -->
            <div style="margin-top: 16px; text-align:center;">
              <button id="try-notify-button" type="button" class="btn btn-outline">
                🔔 Try Notify Me
              </button>
              <button id="save-story-draft-button" type="button" class="btn btn-outline">
    💾 Simpan Story
  </button>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new NewPresenter({
      view: this,
      model: CityCareAPI,
    });
    this.#takenDocumentations = [];

    this.#presenter.showNewFormMap();
    this.#setupForm();

    // Setup tombol notifikasi
    this.#setupNotifyButton();

    this.#setupSaveStoryButton();
  }

  // 💾 FUNGSI UNTUK MENYIMPAN STORY KE INDEXEDDB
#setupSaveStoryButton() {
  const btn = document.getElementById('save-story-draft-button');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const nameInput = this.#form.querySelector('[name="name"]');
    const descriptionInput = this.#form.querySelector('[name="description"]');
    const latitudeInput = this.#form.querySelector('[name="latitude"]');
    const longitudeInput = this.#form.querySelector('[name="longitude"]');

    // Validasi: minimal ada nama story
    if (!nameInput || !nameInput.value.trim()) {
      alert('❌ Nama story harus diisi terlebih dahulu!');
      return;
    }

    // Validasi: minimal ada 1 foto
    if (this.#takenDocumentations.length === 0) {
      alert('❌ Tambahkan minimal 1 foto untuk story Anda!');
      return;
    }

    try {
      // Convert blob images to base64 untuk disimpan di IndexedDB
      const imagesBase64 = await Promise.all(
        this.#takenDocumentations.map(async (doc) => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(doc.blob);
          });
        })
      );

      const storyData = {
        id: `draft-${Date.now()}`, // ID unik untuk draft
        name: nameInput.value.trim(),
        description: descriptionInput ? descriptionInput.value.trim() : '',
        photoUrl: imagesBase64[0], // Gambar pertama sebagai thumbnail
        images: imagesBase64, // Semua gambar
        lat: latitudeInput ? parseFloat(latitudeInput.value) : null,
        lon: longitudeInput ? parseFloat(longitudeInput.value) : null,
        createdAt: new Date().toISOString(),
        isDraft: true, // Penanda bahwa ini draft
      };

      await Database.putReport(storyData);
      alert('✅ Story berhasil disimpan ke IndexedDB!');
      
      // Optional: Clear form setelah simpan
      // this.clearForm();
    } catch (error) {
      console.error('Error saving story to IndexedDB:', error);
      alert('❌ Gagal menyimpan story: ' + error.message);
    }
  });
}

  // 🔔 FUNGSI TAMBAHAN UNTUK PUSH NOTIFICATION
  #setupNotifyButton() {
    const btn = document.getElementById('try-notify-button');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        alert('Browser Anda tidak mendukung notifikasi.');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        alert('Izin notifikasi ditolak 😢');
        return;
      }

      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification('🔔 Notifikasi Aktif!', {
          body: 'Selamat! Push Notification Anda sudah berfungsi 🎉',
          icon: '/icons/icon-192x192.png',
        });
      } else {
        new Notification('🔔 Notifikasi Aktif!', {
          body: 'Selamat! Push Notification Anda sudah berfungsi 🎉',
        });
      }
    });
  }

  // ================== kode lama ==================

  #setupForm() {
    this.#form = document.getElementById('new-form');
    this.#form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const nameInput = this.#form.querySelector('[name="name"]');
      const descriptionInput = this.#form.querySelector('[name="description"]');
      const latitudeInput = this.#form.querySelector('[name="latitude"]');
      const longitudeInput = this.#form.querySelector('[name="longitude"]');

      const data = {
        name: nameInput ? nameInput.value.trim() : '',
        description: descriptionInput ? descriptionInput.value.trim() : '',
        evidenceImages: this.#takenDocumentations.map((picture) => picture.blob),
        latitude: latitudeInput ? latitudeInput.value : null,
        longitude: longitudeInput ? longitudeInput.value : null,
      };

      await this.#presenter.postNewStory(data);
    });

    document.getElementById('documentations-input').addEventListener('change', async (event) => {
      const insertingPicturesPromises = Object.values(event.target.files).map(async (file) => {
        return await this.#addTakenPicture(file);
      });
      await Promise.all(insertingPicturesPromises);

      await this.#populateTakenPictures();
    });

    document.getElementById('documentations-input-button').addEventListener('click', () => {
      document.getElementById('documentations-input').click();
    });

    const cameraContainer = document.getElementById('camera-container');
    document
      .getElementById('open-documentations-camera-button')
      .addEventListener('click', async (event) => {
        cameraContainer.classList.toggle('open');
        this.#isCameraOpen = cameraContainer.classList.contains('open');

        if (this.#isCameraOpen) {
          event.currentTarget.innerHTML = '<i class="fas fa-times"></i> Tutup Kamera';
          this.#setupCamera();
          await this.#camera.launch();
          return;
        }

        event.currentTarget.innerHTML = '<i class="fas fa-camera"></i> Buka Kamera';
        this.#camera.stop();
      });
  }

  async initialMap() {
    this.#map = await Map.build('#map', {
      zoom: 15,
      locate: true,
    });

    const centerCoordinate = this.#map.getCenter();
    this.#draggableMarker = this.#map.addMarker(
      [centerCoordinate.latitude, centerCoordinate.longitude],
      { draggable: 'true' },
    );

    this.#draggableMarker.on('moveend', (event) => {
      const coordinate = event.target.getLatLng();
      this.#updateLatLngInput(coordinate.lat, coordinate.lng);
    });

    this.#map.on('click', (event) => {
      const { lat, lng } = event.latlng;
      this.#draggableMarker.setLatLng([lat, lng]);
      this.#updateLatLngInput(lat, lng);
    });
  }

  #updateLatLngInput(latitude, longitude) {
    const latitudeInput = this.#form.querySelector('[name="latitude"]');
    const longitudeInput = this.#form.querySelector('[name="longitude"]');
    if (latitudeInput) latitudeInput.value = latitude;
    if (longitudeInput) longitudeInput.value = longitude;
  }

  #setupCamera() {
    if (!this.#camera) {
      this.#camera = new Camera({
        video: document.getElementById('camera-video'),
        cameraSelect: document.getElementById('camera-select'),
        canvas: document.getElementById('camera-canvas'),
      });
    }

    this.#camera.addCheeseButtonListener('#camera-take-button', async () => {
      const image = await this.#camera.takePicture();
      await this.#addTakenPicture(image);
      await this.#populateTakenPictures();
    });
  }

  async #addTakenPicture(image) {
    let blob = image;
    if (image instanceof String || typeof image === 'string') {
      blob = await convertBase64ToBlob(image, 'image/png');
    }
    const newDocumentation = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      blob: blob,
    };
    this.#takenDocumentations = [...this.#takenDocumentations, newDocumentation];
  }

  async #populateTakenPictures() {
    const html = this.#takenDocumentations.reduce((accumulator, picture, currentIndex) => {
      const imageUrl = URL.createObjectURL(picture.blob);
      return accumulator.concat(`
        <li class="new-form__documentations__outputs-item">
          <button type="button" data-deletepictureid="${picture.id}" class="new-form__documentations__outputs-item__delete-btn">
            <img src="${imageUrl}" alt="Foto story ke-${currentIndex + 1}">
          </button>
        </li>
      `);
    }, '');
    document.getElementById('documentations-taken-list').innerHTML = html;

    document.querySelectorAll('button[data-deletepictureid]').forEach((button) =>
      button.addEventListener('click', (event) => {
        const pictureId = event.currentTarget.dataset.deletepictureid;
        const deleted = this.#removePicture(pictureId);
        if (!deleted) console.log(`Picture with id ${pictureId} was not found`);
        this.#populateTakenPictures();
      }),
    );
  }

  #removePicture(id) {
    const selectedPicture = this.#takenDocumentations.find((p) => p.id == id);
    if (!selectedPicture) return null;
    this.#takenDocumentations = this.#takenDocumentations.filter((p) => p.id != selectedPicture.id);
    return selectedPicture;
  }

  storeSuccessfully(message) {
    alert(`✅ ${message}`);
    this.clearForm();
    location.hash = '/';
  }

  storeFailed(message) {
    alert(`❌ ${message}`);
  }

  clearForm() {
    this.#form.reset();
    this.#takenDocumentations = [];
    this.#populateTakenPictures();
  }

  showMapLoading() {
    document.getElementById('map-loading-container').innerHTML = generateLoaderAbsoluteTemplate();
  }

  hideMapLoading() {
    document.getElementById('map-loading-container').innerHTML = '';
  }

  showSubmitLoadingButton() {
    document.getElementById('submit-button-container').innerHTML = `
      <button class="btn" type="submit" disabled>
        <i class="fas fa-spinner loader-button"></i> Membuat Story...
      </button>
    `;
  }

  hideSubmitLoadingButton() {
    document.getElementById('submit-button-container').innerHTML = `
      <button class="btn" type="submit">
        <i class="fas fa-paper-plane"></i> Buat Story
      </button>
    `;
  }
}
