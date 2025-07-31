const gulp = require('gulp');
const less = require('gulp-less');
const uglify = require('gulp-uglify');
const rename = require('gulp-rename');
const readme = require('gulp-readme-to-markdown');
const del = require('del');
const path = require('path');
const merge = require('merge-stream');

function getSubdir(file) {
  const dir = path.dirname(path.normalize(file));
  return ('.' === dir) ? '' : dir;
}

// Compile and minify all *.less files in ./styles as *.css
function lessTask() {
  return gulp.src(['./styles/*.less', '!**/_*.less'])
    .pipe(less({ cleancss: true }))
    .pipe(gulp.dest('./styles/'));
}

// Minify all *.js files in ./js as *.min.js
function jsTask() {
  return gulp.src(['./js/*.js', '!./js/*.min.js'])
    .pipe(uglify())
    .pipe(rename({ suffix: '.min' }))
    .pipe(gulp.dest('./js'));
}

// Generate README.md etc from the WordPress readme.txt
function readmeTask() {
  return gulp.src(['readme.txt'])
    .pipe(readme({
      details: false,
      screenshot_ext: 'jpg',
      extract: {
        'Changelog': 'CHANGELOG',
        'Frequently Asked Questions': 'FAQ',
        'Screenshots': null
      }
    }))
    .pipe(gulp.dest('.'));
}

// Copy everything needed for a SVN release to the /build directory.
async function buildTask() {
  await del('./build');
  const sources = [
    'img/*',
    'js/*',
    'lng/*',
    'php/*',
    'styles/*.css',
    '*.php',
    '*.txt',
    '*.md'
  ];
  const streams = sources.map(source => {
    const dir = getSubdir(source);
    return gulp.src(source).pipe(gulp.dest('./build/' + dir));
  });
  return merge(streams);
}

// Watch files for changes
function watchTask() {
  gulp.watch(['./js/*.js', '!./js/*.min.js'], jsTask);
  gulp.watch('./styles/*.less', lessTask);
  gulp.watch('./readme.txt', readmeTask);
}

exports.less = lessTask;
exports.js = jsTask;
exports.readme = readmeTask;
exports.build = gulp.series(jsTask, lessTask, readmeTask, buildTask);
exports.default = gulp.series(lessTask, jsTask, readmeTask, watchTask);
