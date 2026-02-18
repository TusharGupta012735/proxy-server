import express from 'express';
import {handleProxy} from './proxy.js';

export const startServer = (port : number, origin : string) => {
    const app = express();

    app.use(express.json());

    app.use(handleProxy(origin));

    app.listen(port, () => {
      console.log(`🚀 Proxy running on http://localhost:${port}`);
      console.log(`🔁 Forwarding to ${origin}`);
    });
}