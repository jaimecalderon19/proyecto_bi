export interface SensorRecord {
  fecha_inicio: string;
  fecha_fin: string;
  block_name: string;
  data_type: string;
  value: number;
}

export interface QueryFilters {
  fecha_inicio?: string;
  fecha_fin?: string;
  block_name?: string;
  data_type?: string;
}

export interface ColumnMapping {
  data_type: string;
  regex: RegExp;
}

export interface DataStore {
  records: SensorRecord[];
}
