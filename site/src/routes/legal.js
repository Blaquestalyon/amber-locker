'use strict';

function legal(req, res) {
  return res.render('legal', {
    title: 'Legal — The Fine Print',
    page: 'legal',
  });
}

module.exports = { legal };
