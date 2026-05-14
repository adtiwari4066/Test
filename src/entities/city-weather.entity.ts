import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity()
export class CityWeather {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  city: string;

  @Column('float')
  temperature: number;

  @Column('float', { nullable: true })
  forecastMin: number;

  @Column('float', { nullable: true })
  forecastMax: number;

  @Column({ default: false })
  isHot: boolean;

  @CreateDateColumn()
  queryDate: Date;
}
