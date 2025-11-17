import { userTable } from "./user/users"
import { processTemplateTable } from "./process/processes"
import { taskTable } from "./process/task"
import { approvalRecordTable } from "./process/approvalRecords"

userTable.init()
processTemplateTable.init()
taskTable.init()
approvalRecordTable.init()

export { userTable, processTemplateTable, taskTable, approvalRecordTable }