# delete-prod-please-line

One polite line left behind after deleting production: sincerest apologies, with the backup, the incident report, and the resignation left in alphabetical order. Running the program validates the line (single line, plain ASCII, exactly one semicolon, the three left-behind items verified in alphabetical sequence), writes it to `entry.txt` inside `MAKEFUN_OUTPUT_DIR`, reads it back to verify it is byte-identical, and prints it to stdout.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---
