#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import {startServer} from "./server.js"

yargs(hideBin(process.argv))
  .command(
    "serve",
    "start the proxy server",
    (yargs) => {
      return yargs
        .option("port", {
          type: "number",
          alias: "p",
          description: "Port to run the server on",
          default: 8080,
        })
        .option("origin", {
          type: "string",
          alias: "o",
          description: "Target server to proxy to",
        });
    },
    (argv) => {
      if (argv.verbose) {
        console.info(`start server on :${argv.port}`);
        console.info(`proxy to ${argv.origin}`);
      }
      startServer(argv.port as number, argv.origin as string);
    },
  )
  .command(
    "remove-cache",
    "remove all cached files",
    (yargs) => {
      return yargs;
    },
    (argv) => {
      if (argv.verbose) console.info("remove all cached files");
    },
  )
  .option("verbose", {
    alias: "v",
    type: "boolean",
    description: "Run with verbose logging",
  })
  .parse();
