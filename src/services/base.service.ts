import { FindAttributeOptions, FindOptions, Model, ModelStatic, OrderItem, WhereOptions } from 'sequelize';

import { NotFoundError } from '../errors';
import { PaginatedResponse } from '../interfaces/common.interface';

class BaseService<T extends Model> {
  protected defaultModel: ModelStatic<T>;

  constructor(model: ModelStatic<T>) {
    this.defaultModel = model;
  }

  async getAll(
    whereQuery: WhereOptions<T>,
    options?: {
      limit?: number;
      offset?: number;
      order?: OrderItem[];
      attributes?: FindAttributeOptions;
    },
  ): Promise<T[]> {
    const query: FindOptions<T> = {
      where: whereQuery,
      ...options,
    };

    return this.defaultModel.findAll(query);
  }

  async getById(id: string | number): Promise<T> {
    const record = await this.defaultModel.findByPk(id);

    if (!record) {
      throw new NotFoundError(`${this.defaultModel.name} not found`);
    }

    return record;
  }

  async create(data: any): Promise<T> {
    return this.defaultModel.create(data);
  }

  async update(id: string | number, data: any): Promise<T> {
    const record = await this.getById(id);
    return record.update(data);
  }

  async delete(id: string | number): Promise<void> {
    const record = await this.getById(id);
    await record.destroy();
  }

  async paginate(
    whereQuery: WhereOptions<T>,
    page: number = 1,
    limit: number = 10,
    order?: OrderItem[],
  ): Promise<PaginatedResponse<T>> {
    const offset = (page - 1) * limit;

    const { count, rows } = await this.defaultModel.findAndCountAll({
      where: whereQuery,
      limit,
      offset,
      order,
    });

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit),
      },
    };
  }
}

export default BaseService;
export { BaseService };
