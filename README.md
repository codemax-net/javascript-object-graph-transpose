# @codemax/jogt

Transpose JavaScript object graphs into a property-oriented representation and reconstruct them while preserving shared references and cycles.

## Install

```sh
npm install git+https://s3.codemax.net/metaxas/javascript-object-graph-transpose.git
```

## Usage

ES modules can import the named exports:

```js
import { object2transpose, transpose2object } from '@codemax/jogt';

const shared = { name: 'shared' };
const input = {
  first: shared,
  second: shared,
};
input.self = input;

const transposed = object2transpose(input);
const serialized = JSON.stringify(transposed);
const restored = transpose2object(JSON.parse(serialized));

console.log(restored.first === restored.second); // true
console.log(restored.self === restored); // true
```

CommonJS applications can use `require`:

```js
const { object2transpose, transpose2object } = require('@codemax/jogt');

const transposed = object2transpose({ answer: 42 });
const restored = transpose2object(JSON.parse(JSON.stringify(transposed)));

console.log(restored.answer); // 42
```

`object2transpose(object)` creates the transposed representation. The result can be JSON-serialized and parsed before reconstruction.

`transpose2object(transpose, noarrays)` reconstructs the object graph. Set `noarrays` to `true` to reconstruct array references as plain objects.

## Development

Run the unit tests with Node.js 18 or later:

```sh
npm test
```

## Current behavior

Sparse arrays retain holes before their last present element, while trailing holes are not preserved through a round trip.
