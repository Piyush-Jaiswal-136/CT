import React from 'react';
interface Column {
  key: string;
  header: string;
  width?: string;
  render?: (value: any, item: any) => React.ReactNode;
}
interface TableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: any) => void;
  rowClassName?: (item: any) => string;
}
const Table: React.FC<TableProps> = ({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data available',
  onRowClick,
  rowClassName
}) => {
  if (loading) {
    return <div className="flex justify-center items-center h-60">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>;
  }
  return <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map(column => <th key={column.key} scope="col" className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${column.width || ''}`}>
                {column.header}
              </th>)}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.length === 0 ? <tr>
              <td colSpan={columns.length} className="px-6 py-4 text-center text-sm text-gray-500">
                {emptyMessage}
              </td>
            </tr> : data.map((item, index) => <tr key={index} onClick={() => onRowClick && onRowClick(item)} className={`${onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''} ${rowClassName ? rowClassName(item) : ''}`}>
                {columns.map(column => <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {column.render ? column.render(item[column.key], item) : item[column.key]}
                  </td>)}
              </tr>)}
        </tbody>
      </table>
    </div>;
};
export default Table;