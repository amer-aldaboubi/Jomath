Sources of two small files that the site loads. Build them again only after a change here:

    npm i esbuild ts-fsrs@6.0.1 perfect-freehand@1.2.3
    npx esbuild src-tools/review.src.js --bundle --minify --outfile=review.js
    npx esbuild src-tools/pen.src.js --bundle --minify --outfile=pen.js
