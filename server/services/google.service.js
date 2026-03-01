const axios = require('axios');

const googleService = {
  async searchImages(query) {
    try {
      const res = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          key: process.env.GOOGLE_SEARCH_API_KEY,
          cx: process.env.GOOGLE_SEARCH_ENGINE_ID,
          q: `baby ${query}`,
          searchType: 'image',
          num: 10,
          safe: 'active',
          imgSize: 'medium'
        }
      });
      return res.data.items?.map(item => ({
        url: item.link,
        thumbnail: item.image?.thumbnailLink,
        title: item.title,
        width: item.image?.width,
        height: item.image?.height
      })) || [];
    } catch (err) {
      console.error('Google image search error:', err.message);
      return [];
    }
  },

  async geocodeAddress(address) {
    try {
      const res = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: { address, key: process.env.GOOGLE_PLACES_API_KEY, region: 'za' }
      });
      const result = res.data.results?.[0];
      if (!result) return null;
      return {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        formattedAddress: result.formatted_address
      };
    } catch (err) {
      console.error('Geocode error:', err.message);
      return null;
    }
  },

  async autocompletePlaces(input) {
    try {
      const res = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', {
        params: { input, key: process.env.GOOGLE_PLACES_API_KEY, components: 'country:za', types: 'address' }
      });
      return res.data.predictions?.map(p => ({ description: p.description, placeId: p.place_id })) || [];
    } catch (err) {
      console.error('Autocomplete error:', err.message);
      return [];
    }
  }
};

module.exports = { googleService };
