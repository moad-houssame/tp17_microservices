const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

// Charger la définition Protobuf depuis employee.proto
const root = protobuf.loadSync('employee.proto');
const EmployeeList = root.lookupType('Employees');

// Construire la liste d'employés
const employees = [];

employees.push({
  id: 1,
  name: 'Ali',
  salary: 9000
});

employees.push({
  id: 2,
  name: 'Kamal',
  salary: 22000
});

employees.push({
  id: 3,
  name: 'Amal',
  salary: 23000
});

// Objet racine compatible avec message Employees
let jsonObject = { employee: employees };

console.log('=== DÉMARRAGE DU LAB JSON, XML ET PROTOBUF ===\n');

// ---------- JSON : encodage ----------
console.time('JSON encode');
let jsonData = JSON.stringify(jsonObject);
console.timeEnd('JSON encode');

// ---------- JSON : décodage ----------
console.time('JSON decode');
let jsonDecoded = JSON.parse(jsonData);
console.timeEnd('JSON decode');

// ---------- XML ----------
// Options de conversion JSON -> XML
const options = {
  compact: true,
  ignoreComment: true,
  spaces: 0
};

// ---------- XML : encodage ----------
console.time('XML encode');
let xmlData = "<root>\n" + convert.json2xml(jsonObject, options) + "\n</root>";
console.timeEnd('XML encode');

// ---------- XML : décodage ----------
console.time('XML decode');
// Conversion XML -> JSON (texte) -> objet JS
let xmlJson = convert.xml2json(xmlData, { compact: true });
let xmlDecoded = JSON.parse(xmlJson);
console.timeEnd('XML decode');

// ---------- Protobuf ----------
// Vérification de conformité avec le schéma Protobuf
let errMsg = EmployeeList.verify(jsonObject);
if (errMsg) {
  throw Error(errMsg);
}

// ---------- Protobuf : encodage ----------
console.time('Protobuf encode');
let message = EmployeeList.create(jsonObject);
let buffer = EmployeeList.encode(message).finish();
console.timeEnd('Protobuf encode');

// ---------- Protobuf : décodage ----------
console.time('Protobuf decode');
let decodedMessage = EmployeeList.decode(buffer);
// Optionnel : conversion vers objet JS "classique"
let protoDecoded = EmployeeList.toObject(decodedMessage);
console.timeEnd('Protobuf decode');

// ---------- Écriture des fichiers ----------
fs.writeFileSync('data.json', jsonData);
fs.writeFileSync('data.xml', xmlData);
fs.writeFileSync('data.proto', buffer);

console.log('\n=== FICHIERS CRÉÉS ===');
console.log('✓ data.json - Format JSON');
console.log('✓ data.xml - Format XML');  
console.log('✓ data.proto - Format Protobuf binaire');

// ---------- Mesure des tailles ----------
const jsonFileSize = fs.statSync('data.json').size;
const xmlFileSize = fs.statSync('data.xml').size;
const protoFileSize = fs.statSync('data.proto').size;

console.log('\n=== COMPARAISON DES TAILLES DE FICHIERS ===');
console.log(`Taille de 'data.json' : ${jsonFileSize} octets`);
console.log(`Taille de 'data.xml'  : ${xmlFileSize} octets`);
console.log(`Taille de 'data.proto': ${protoFileSize} octets`);

// Calcul des ratios de compression
const xmlToJsonRatio = ((xmlFileSize - jsonFileSize) / jsonFileSize * 100).toFixed(1);
const protoToJsonRatio = ((protoFileSize - jsonFileSize) / jsonFileSize * 100).toFixed(1);

console.log('\n=== ANALYSE ===');
console.log(`XML est ${xmlToJsonRatio > 0 ? 'plus grand' : 'plus petit'} que JSON de ${Math.abs(xmlToJsonRatio)}%`);
console.log(`Protobuf est ${protoToJsonRatio > 0 ? 'plus grand' : 'plus petit'} que JSON de ${Math.abs(protoToJsonRatio)}%`);

const efficiency = ((1 - protoFileSize / jsonFileSize) * 100).toFixed(1);
console.log(`📈 Protobuf est ${efficiency}% plus efficace que JSON en termes de taille`);

console.log('\n=== CONCLUSION ===');
console.log('🔍 Protobuf utilise des numéros de champ au lieu de noms de champ');
console.log('📦 Format binaire très compact');
console.log('⚡ Idéal pour les communications réseau à haute performance');
console.log('🚀 C\'est pourquoi gRPC préfère Protobuf à JSON/XML');
