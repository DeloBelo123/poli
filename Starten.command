#!/bin/zsh
cd "${0:A:h}"
if ! command -v node >/dev/null 2>&1; then
  print "Bitte zuerst Node.js ab Version 22 installieren: https://nodejs.org"
  read "?Zum Schließen Enter drücken."
  exit 1
fi
if [[ ! -d node_modules/qrcode ]]; then
  npm install --ignore-scripts --no-audit --no-fund --cache "$PWD/.npm-cache" || exit 1
fi
print "Veto-Labor: http://localhost:4173"
print "Diese Terminal-Sitzung während des Unterrichts geöffnet lassen."
npm start
