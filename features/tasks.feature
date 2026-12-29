Feature: Task management

  Scenario: Add a valid task
    Given I open the Task Manager
    When I add a task "Write report" with priority "High"
    Then I should see "Write report" in the list with priority "High"

  Scenario: Reject an empty title
    Given I open the Task Manager
    When I add a task with an empty title
    Then I should see the error "Title is required"

  Scenario: Reject a past due date
    Given I open the Task Manager
    When I add a task "Old" with due date "2000-01-01"
    Then I should see the error "Due date cannot be in the past"

  Scenario: Search tasks by title
    Given tasks "Buy milk" and "Write report" exist
    When I search for "milk"
    Then only "Buy milk" is shown

  Scenario: Mark a task as done
    Given a task "Pay bills" exists
    When I tick the task "Pay bills"
    And I reload the page
    Then the task "Pay bills" is shown as done

  Scenario: Delete a task
    Given a task "Temp task" exists
    When I delete the task "Temp task"
    Then "Temp task" is no longer in the list

  Scenario: Pagination
    Given 12 tasks exist
    Then page 1 shows 10 tasks
    When I click Next
    Then the page shows the remaining tasks