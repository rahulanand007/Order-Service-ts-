import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import path from "path";
import fs from "fs";

// Path to the folder containing all your swagger YAML files
const docsDir = path.resolve(__dirname, "docs");

// Get all .yaml or .yml files in the docs directory
const yamlFiles = fs
  .readdirSync(docsDir)
  .filter((file) => file.endsWith(".yaml") || file.endsWith(".yml"));

// Load and merge all YAML files
const combinedDoc = yamlFiles.reduce(
  (acc, file) => {
    const docPath = path.join(docsDir, file);
    const doc = YAML.load(docPath);

    acc.paths = { ...acc.paths, ...doc.paths };

    if (doc.components?.schemas) {
      acc.components.schemas = {
        ...acc.components.schemas,
        ...doc.components.schemas,
      };
    }

    return acc;
  },
  {
    openapi: "3.0.0",
    info: {
      title: "Your API",
      version: "1.0.0",
      description: "Merged Swagger docs from YAML files",
    },
    paths: {},
    components: {
      schemas: {},
    },
  }
);

export { swaggerUi, combinedDoc };
