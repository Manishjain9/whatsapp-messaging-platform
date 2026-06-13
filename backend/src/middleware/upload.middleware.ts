import multer from 'multer';
import path from 'path';
import { createError } from '../utils/errors';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'catalogue') {
      cb(null, 'uploads/catalogues');
    } else {
      cb(null, 'uploads/temp');
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req: any, file: any, cb: any) => {
  const allowedMimes = {
    catalogue: ['application/pdf'],
    csv: ['text/csv', 'application/vnd.ms-excel'],
    excel: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  };

  if (file.fieldname === 'catalogue' && !allowedMimes.catalogue.includes(file.mimetype)) {
    return cb(createError.badRequest('Only PDF files are allowed for catalogues'));
  }

  cb(null, true);
};

export const uploadPDF = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
}).single('catalogue');

export const uploadCSV = multer({
  fileFilter: (req, file, cb) => {
    if (!['text/csv', 'application/vnd.ms-excel'].includes(file.mimetype)) {
      return cb(createError.badRequest('Only CSV files are allowed'));
    }
    cb(null, true);
  },
  limits: { fileSize: 10 * 1024 * 1024 },
}).single('file');
