Feature: Everyone logs in to use Company Space
  As the people of the space
  I want the space, its avatar and its AI to be for people who are logged in
  So that what we keep in it stays among us

  Scenario: A visitor who is not logged in is asked to log in, with no chat
    Given I am an anonymous user
     When I go to "/"
     Then I should see "Log in"
      And I should not see a ".ai-chat-panel" element
      And I should not see a "deep-chat" element

  Scenario: An account without a role of the space gets no chat
    Given I am a logged in user with the "Authenticated user" user
     When I go to "/user"
     Then I should not see a ".ai-chat-panel" element
