class CreateDogs < ActiveRecord::Migration[8.1]
  def change
    create_table :dogs do |t|
      t.string :name
      t.string :breed
      t.string :size
      t.references :client, null: false, foreign_key: true

      t.timestamps
    end
  end
end
