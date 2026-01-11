import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";
import PizZipUtils from 'pizzip/utils/index.js';
import expressionParser from 'docxtemplater/expressions';

function loadFile(url, callback) {
  PizZipUtils.getBinaryContent(url, callback);
}

export async function exportMealPlanToWord({
  snapshot,
  templatePath = "/data/TemplateEjemplo.docx",
  fileName = "Plan_Alimenticio.docx",
}) {
  if (!snapshot) throw new Error("Snapshot requerido para exportar a Word");

  loadFile(
    templatePath,
    function (error, content) {
      if (error) {
        throw error;
      }

      const zip = new PizZip(content);
      
      const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      parser: expressionParser,
    });

    doc.render(snapshot);

    const out = doc.getZip().generate({
            type: 'blob',
            mimeType:
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          }); //Output the document using Data-URI
          saveAs(out, fileName);

    }
  )
  

  

    
}