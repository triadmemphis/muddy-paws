class AddDayOffToGroomers < ActiveRecord::Migration[8.1]
  def change
    # 0 = Sunday ... 6 = Saturday, same as Date#wday
    add_column :groomers, :day_off, :integer
  end
end
