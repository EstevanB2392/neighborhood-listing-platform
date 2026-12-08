import {openStore} from '../../src/lib/lab9/store.mjs';
const store=openStore(process.argv[2]);
try{store.voice({id:process.argv[3],recipient:'alpha',fromSuffix:'***0123',toSuffix:'***0100'},true);}
finally{store.close();}
