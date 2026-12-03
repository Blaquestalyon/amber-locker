'use strict';

function about(req, res) {
  return res.render('about', {
    title: 'About — The Fine Print',
    page: 'about',
  });
}

module.exports = { about };
