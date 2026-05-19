import { Request, Response, NextFunction } from 'express';
import { processExcel, queryRecords } from '../services/excelService';
import { QueryFilters } from '../interfaces';

export async function uploadAndProcess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No se envió ningún archivo' });
      return;
    }

    console.log('[INFO] Archivo recibido:', req.file.originalname);

    const records = await processExcel(req.file.path);

    res.json({
      total: records.length,
      data: records,
    });
  } catch (error: any) {
    console.error('[ERROR]', error.message);
    next(error);
  }
}

export function getData(req: Request, res: Response) {
  const filters: QueryFilters = {
    fecha_inicio: req.query.fecha_inicio as string | undefined,
    fecha_fin: req.query.fecha_fin as string | undefined,
    block_name: req.query.block_name as string | undefined,
    data_type: req.query.data_type as string | undefined,
  };

  const records = queryRecords(filters);
  res.json({
    total: records.length,
    filters,
    data: records,
  });
}
