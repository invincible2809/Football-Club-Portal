// Custom Decap widget: pick several saved Full-Time pages at once (the built-in file picker only takes one).
// The browser keeps just each page's fixtures/results tables (a few KB) and stores them as JSON text in the entry.
// scripts/import-fulltime.mjs --from-upload reads that text; .github/workflows/import-uploaded-pages.yml runs it.
(function () {
  var readTables = function (file) {
    return file.text().then(function (text) {
      var doc = new DOMParser().parseFromString(text, 'text/html');
      var tables = Array.prototype.map.call(doc.querySelectorAll('.fixtures-table, .results-table'), function (t) {
        return t.outerHTML;
      });
      return { name: file.name, html: tables.join('\n') };
    });
  };
  var parse = function (value) {
    try {
      return value ? JSON.parse(value) : [];
    } catch (e) {
      return [];
    }
  };

  var Control = createClass({
    onPick: function (e) {
      var onChange = this.props.onChange;
      var files = Array.prototype.slice.call(e.target.files);
      Promise.all(files.map(readTables)).then(function (pages) {
        onChange(pages.length ? JSON.stringify(pages) : '');
      });
    },
    render: function () {
      var pages = parse(this.props.value);
      return h(
        'div',
        { className: this.props.classNameWrapper },
        h('input', { type: 'file', id: this.props.forID, multiple: true, accept: '.html,.htm,text/html', onChange: this.onPick }),
        h('p', { style: { marginTop: '8px' } }, pages.length ? pages.length + ' page(s) ready. Click Publish to import them.' : 'No pages chosen yet.'),
        h(
          'ul',
          null,
          pages.map(function (p) {
            return h('li', { key: p.name }, p.name + (p.html ? '' : ' (no fixtures found on this page, check you saved the right one)'));
          })
        )
      );
    },
  });
  var Preview = createClass({
    render: function () {
      return h('p', null, parse(this.props.value).length + ' page(s) to import');
    },
  });
  CMS.registerWidget('multipages', Control, Preview);
})();
