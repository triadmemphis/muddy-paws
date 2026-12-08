class CreateAppointments < ActiveRecord::Migration[8.1]
  def change
    create_table :appointments do |t|
      t.references :dog, null: false, foreign_key: true
      t.references :groomer, null: false, foreign_key: true
      t.references :service, null: false, foreign_key: true
      t.datetime :start_time, null: false
      t.string :status, null: false, default: "booked"

      t.timestamps
    end
  end
end
