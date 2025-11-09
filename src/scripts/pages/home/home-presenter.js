export default class HomePresenter {
  #view;
  #model;

  constructor({ view, model }) {
    this.#view = view;
    this.#model = model;
  }

  async showStoriesListMap() {
    this.#view.showMapLoading();
    try {
      await this.#view.initialMap();
    } catch (error) {
      console.error('showStoriesListMap: error:', error);
    } finally {
      this.#view.hideMapLoading();
    }
  }

  async initialGalleryAndMap() {
    this.#view.showLoading();
    try {
      await this.showStoriesListMap();

      const response = await this.#model.getAllStories({
        location: 1, // ambil stories yang punya lokasi (lat, lon)
        size: 50,    // ambil 50 story maksimal
      });

      if (!response.ok || response.error) {
        console.error('initialGalleryAndMap: response:', response);
        this.#view.populateStoriesListError(response.message || 'Gagal memuat story');
        return;
      }

      // listStory adalah array berisi story (lihat dokumentasi Dicoding)
      const stories = response.listStory || [];

      this.#view.populateStoriesList('Berhasil memuat story', stories);
    } catch (error) {
      console.error('initialGalleryAndMap: error:', error);
      this.#view.populateStoriesListError(error.message);
    } finally {
      this.#view.hideLoading();
    }
  }
}
