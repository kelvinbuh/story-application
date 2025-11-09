export default class NewPresenter {
  #view;
  #model;

  constructor({ view, model }) {
    this.#view = view;
    this.#model = model;
  }

  async showNewFormMap() {
    this.#view.showMapLoading();
    try {
      await this.#view.initialMap();
    } catch (error) {
      console.error('showNewFormMap: error:', error);
    } finally {
      this.#view.hideMapLoading();
    }
  }

  async postNewStory({ name, description, evidenceImages, latitude, longitude }) {
    this.#view.showSubmitLoadingButton();
    try {
      // Validasi: minimal 1 foto
      if (!evidenceImages || evidenceImages.length === 0) {
        this.#view.storeFailed('Mohon tambahkan minimal 1 foto untuk story Anda');
        return;
      }

      // Validasi: judul tidak kosong
      if (!name || name.trim() === '') {
        this.#view.storeFailed('Judul story tidak boleh kosong');
        return;
      }

      // Gabungkan judul dan deskripsi user
      const fullDescription = `Judul: ${name.trim()}` + (description ? `\n\nDeskripsi: ${description.trim()}` : '');

      // Siapkan data untuk API guest
      const data = {
        description: fullDescription,
        photo: evidenceImages[0], // hanya kirim foto pertama
        lat: latitude ? parseFloat(latitude) : undefined,
        lon: longitude ? parseFloat(longitude) : undefined,
      };

      console.log('Posting new story with data:', {
        description: fullDescription,
        hasPhoto: !!data.photo,
        lat: data.lat,
        lon: data.lon,
      });

      // Panggil API guest (tanpa token)
      const response = await this.#model.addNewStory(data);

      if (!response.error) {
        this.#view.storeSuccessfully(response.message || 'Story berhasil dibuat! 🎉');
        return;
      }

      console.error('postNewStory: response error:', response);
      this.#view.storeFailed(response.message || 'Gagal membuat story');
    } catch (error) {
      console.error('postNewStory: error:', error);
      this.#view.storeFailed(error.message || 'Terjadi kesalahan saat membuat story');
    } finally {
      this.#view.hideSubmitLoadingButton();
    }
  }
}
