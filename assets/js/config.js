/* ============================================================
   NECTAVYA — central business configuration
   Edit these values to update the whole site.
   WhatsApp links are rebuilt from this file on load;
   the hard-coded hrefs in index.html mirror them so contact
   works even with JavaScript disabled.
   ============================================================ */

window.NECTAVYA = {
  brandName: 'Nectavya',
  tagline: 'A little of the forest. A little everyday gold.',

  phoneDisplay: '+91 89440 17585',
  phoneDigits: '918944017585',        // tel:+918944017585
  whatsappDigits: '918944017585',     // https://wa.me/918944017585

  whatsappMessages: {
    general: 'Hi Nectavya! I’d like to know more about your natural honey. Please share the available jar sizes, prices and delivery details. My delivery location is: ',
    order:   'Hi Nectavya! I’d like to order your honey. Please share the available sizes and prices. My delivery location in Nadia is: ',
    source:  'Hi Nectavya! I’d like to know more about your honey’s source and the current batch.'
  },

  addressLocality: 'Chakdaha',
  addressDistrict: 'Nadia',
  addressState: 'West Bengal',
  postalCode: '741222',
  deliveryArea: 'Nadia district',

  productImages: {
    hero: 'https://iili.io/oBAsYj2.webp',
    forest: 'https://iili.io/oBAsqIp.webp',
    honeyMacro: 'https://iili.io/oBAsVvj.webp',
    ritualTea: 'https://iili.io/oBAseG1.webp',
    ritualBreakfast: 'https://iili.io/oBAsjjV.webp'
  },

  // Not yet confirmed by the business — keep null until they are.
  optionalProductSizes: null,
  optionalPrices: null
};
